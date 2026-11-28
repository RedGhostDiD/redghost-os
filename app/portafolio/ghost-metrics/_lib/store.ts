"use client";

// Simulated backend. Seeded history is regenerated on every visit; only what
// the visitor changes is saved, in their own localStorage. Two rules mirror
// the production design:
//  1. Tenant isolation — every read goes through dataset(orgId) and every
//     write is stamped with the session's org. There is no "all orgs" query.
//  2. Authorization — every mutation re-checks the role matrix and the plan,
//     even when the UI already hid the button (in Supabase: RLS + RPC checks).
import { useSyncExternalStore } from "react";
import { can, PLANES, type Action } from "./data";
import { addDays, localDay, todayIn, zonedToUtc } from "./dates";
import { parseCsv } from "./csv";
import { CsvRowSchema, fieldErrors, MemberSchema, OrgSchema, ProductSchema, RegistroSchema, SaleSchema } from "./schemas";
import { DEMO_MEMBERS, DEMO_ORGS, DEMO_USERS, seedCatalog, seedSales } from "./seed";
import type { Category, Member, Org, PlanId, Product, Range, ReportRecord, Role, Sale, SaleStatus, User } from "./types";

const KEY = "gm-state-v1";
const SKEY = "gm-session-v1";

interface Overlay {
  users: User[];
  orgs: Org[];
  orgPatch: Record<string, Partial<Pick<Org, "name" | "giro" | "tz" | "plan">>>;
  members: Member[] | null;
  categories: Category[];
  products: Product[];
  productPatch: Record<string, Partial<Pick<Product, "price" | "active" | "name">>>;
  sales: Sale[];
  saleStatus: Record<string, SaleStatus>;
  reports: ReportRecord[];
  seq: number;
}
export interface Session { userId: string; orgId: string }

const EMPTY: Overlay = { users: [], orgs: [], orgPatch: {}, members: null, categories: [], products: [], productPatch: {}, sales: [], saleStatus: {}, reports: [], seq: 1 };

export class GMError extends Error {
  fields?: Record<string, string>;
  constructor(msg: string, fields?: Record<string, string>) { super(msg); this.fields = fields; }
}

/* ---------- raw storage ---------- */
const listeners = new Set<() => void>();
const emit = () => listeners.forEach((l) => l());
function subscribe(cb: () => void) {
  listeners.add(cb);
  const on = (e: StorageEvent) => { if (e.key === KEY || e.key === SKEY) cb(); };
  window.addEventListener("storage", on);
  return () => { listeners.delete(cb); window.removeEventListener("storage", on); };
}
const read = (k: string) => { try { return localStorage.getItem(k); } catch { return null; } };
const snap = () => `${read(KEY) ?? ""}\u0000${read(SKEY) ?? ""}`;

let lastRaw: string | null = null;
let lastOverlay: Overlay = EMPTY;
function overlay(): Overlay {
  const raw = read(KEY);
  if (raw === lastRaw) return lastOverlay;
  lastRaw = raw;
  try { lastOverlay = raw ? { ...EMPTY, ...(JSON.parse(raw) as Partial<Overlay>) } : EMPTY; } catch { lastOverlay = EMPTY; }
  return lastOverlay;
}
function write(next: Overlay) {
  try { localStorage.setItem(KEY, JSON.stringify(next)); }
  catch { throw new GMError("El navegador no tiene espacio para guardar más datos de la demo. Restablece la demo en Configuración."); }
  emit();
}
function session(): Session | null {
  try { const s = read(SKEY); return s ? (JSON.parse(s) as Session) : null; } catch { return null; }
}
function setSession(s: Session | null) {
  if (s) localStorage.setItem(SKEY, JSON.stringify(s)); else localStorage.removeItem(SKEY);
  emit();
}

/* ---------- directory ---------- */
const allUsers = (o: Overlay) => [...DEMO_USERS, ...o.users];
const allMembers = (o: Overlay) => o.members ?? DEMO_MEMBERS;
function orgById(o: Overlay, id: string): Org | undefined {
  const base = DEMO_ORGS.find((x) => x.id === id) ?? o.orgs.find((x) => x.id === id);
  return base && { ...base, ...o.orgPatch[id] };
}
const roleIn = (o: Overlay, userId: string, orgId: string) => allMembers(o).find((m) => m.userId === userId && m.orgId === orgId)?.role;
export const orgsOf = (userId: string) => {
  const o = overlay();
  return allMembers(o).filter((m) => m.userId === userId).map((m) => ({ org: orgById(o, m.orgId)!, role: m.role })).filter((x) => x.org);
};

/* ---------- per-org dataset (the only way to read business data) ---------- */
export interface Dataset {
  org: Org;
  categories: Category[];
  products: Product[];
  catNames: Map<string, string>;
  sales: Sale[]; // sorted by soldAt
  today: string;
}
let dsCache: { key: string; ds: Dataset } | null = null;

function dataset(o: Overlay, orgId: string): Dataset {
  const org = orgById(o, orgId)!;
  const hour = new Date().toISOString().slice(0, 13);
  const key = `${orgId}|${hour}|${lastRaw}`;
  if (dsCache?.key === key) return dsCache.ds;

  const seed = org.seed ? seedCatalog(orgId) : { categories: [], products: [] };
  const categories = [...seed.categories, ...o.categories.filter((c) => c.orgId === orgId)];
  const products = [...seed.products, ...o.products.filter((p) => p.orgId === orgId)].map((p) => ({ ...p, ...o.productPatch[p.id] }));
  const seeded = org.seed ? seedSales(orgId) : [];
  const tzChanged = org.seed && DEMO_ORGS.find((x) => x.id === orgId)!.tz !== org.tz;
  const mine = o.sales.filter((s) => s.orgId === orgId);
  let sales = mine.length ? [...seeded, ...mine].sort((a, b) => (a.soldAt < b.soldAt ? -1 : a.soldAt > b.soldAt ? 1 : 0)) : seeded;
  const patched = Object.keys(o.saleStatus).length > 0;
  if (tzChanged || patched) {
    sales = sales.map((s) => {
      const st = o.saleStatus[s.id];
      const day = tzChanged ? localDay(s.soldAt, org.tz) : s.day;
      return st || tzChanged ? { ...s, status: st ?? s.status, day } : s;
    });
  }
  const ds: Dataset = { org, categories, products, catNames: new Map(categories.map((c) => [c.id, c.name])), sales, today: todayIn(org.tz) };
  dsCache = { key, ds };
  return ds;
}

/* ---------- plan limits ---------- */
/** The oldest day a plan may query. Data older than this is kept, just not shown. */
export function oldestDay(plan: PlanId, today: string) {
  const d = PLANES[plan].historyDays;
  return d ? addDays(today, -(d - 1)) : null;
}
export function clampRange(r: Range, plan: PlanId, today: string): Range {
  const min = oldestDay(plan, today);
  const from = min && r.from < min ? min : r.from;
  const to = r.to > today ? today : r.to;
  return { from: from > to ? to : from, to };
}

/* ---------- the hook ---------- */
export interface GM {
  ready: boolean;
  session: Session | null;
  user?: User;
  org?: Org;
  role?: Role;
  data?: Dataset;
  reports: ReportRecord[];
  members: (Member & { user: User })[];
  can: (a: Action) => boolean;
}

let hookCache: { key: string; gm: GM } | null = null;
function compute(): GM {
  const o = overlay();
  const s = session();
  const key = `${lastRaw}|${JSON.stringify(s)}|${new Date().toISOString().slice(0, 13)}`;
  if (hookCache?.key === key) return hookCache.gm;
  const role = s ? roleIn(o, s.userId, s.orgId) : undefined;
  const org = s && role ? orgById(o, s.orgId) : undefined;
  const users = allUsers(o);
  const gm: GM = {
    ready: true,
    session: s,
    user: s ? users.find((u) => u.id === s.userId) : undefined,
    org,
    role,
    data: org ? dataset(o, org.id) : undefined,
    reports: org ? o.reports.filter((r) => r.orgId === org.id).sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1)) : [],
    members: org ? allMembers(o).filter((m) => m.orgId === org.id).map((m) => ({ ...m, user: users.find((u) => u.id === m.userId)! })).filter((m) => m.user) : [],
    can: (a) => can(role, a),
  };
  hookCache = { key, gm };
  return gm;
}
const SERVER: GM = { ready: false, session: null, reports: [], members: [], can: () => false };

export function useGM(): GM {
  // The server snapshot is "" and a client one never is, so hydration renders
  // the same loading state as the server before switching to real data.
  const s = useSyncExternalStore(subscribe, snap, () => "");
  return s === "" ? SERVER : compute();
}
/** Server-safe hook for marketing pages that only need to know if someone is signed in. */
export function useSignedIn() {
  const raw = useSyncExternalStore(subscribe, () => read(SKEY), () => null);
  return !!raw;
}

/* ---------- guards ---------- */
function ctx(action?: Action) {
  const o = overlay();
  const s = session();
  if (!s) throw new GMError("Tu sesión terminó. Vuelve a entrar.");
  const role = roleIn(o, s.userId, s.orgId);
  if (!role) throw new GMError("No perteneces a este negocio.");
  if (action && !can(role, action)) throw new GMError("Tu rol no tiene permiso para esta acción.");
  const org = orgById(o, s.orgId)!;
  return { o, s, role, org, plan: PLANES[org.plan] };
}
/** Continues the org's own folio series (TN-30282 → TN-30283); a new org starts at PREFIX-1001. */
function nextFolio(sales: readonly Sale[], orgName: string) {
  let prefix = "";
  let max = 1000;
  for (const s of sales) {
    const m = /^([A-Z]{1,4})-(\d+)$/.exec(s.folio);
    if (m && Number(m[2]) > max) { max = Number(m[2]); prefix = m[1]; }
  }
  if (!prefix) {
    const words = orgName.normalize("NFD").replace(/[^A-Za-z\s]/g, "").trim().split(/\s+/).filter(Boolean);
    prefix = (words.length > 1 ? words.slice(0, 2).map((w) => w[0]).join("") : (words[0] ?? "GM").slice(0, 2)).toUpperCase() || "GM";
  }
  return `${prefix}-${max + 1}`;
}

const nextId = (o: Overlay, p: string) => `${p}-${Date.now().toString(36)}-${(o.seq++).toString(36)}`;

/* ---------- session actions ---------- */
export function login(userId: string, orgId?: string) {
  const list = orgsOf(userId);
  if (!list.length) throw new GMError("Este usuario no pertenece a ningún negocio.");
  const target = orgId && list.some((x) => x.org.id === orgId) ? orgId : list[0].org.id;
  const o = overlay();
  if (o.members?.some((m) => m.userId === userId && m.invited)) {
    write({ ...o, members: o.members.map((m) => (m.userId === userId ? { ...m, invited: false } : m)) });
  }
  setSession({ userId, orgId: target });
}
export function logout() { setSession(null); }
export function switchOrg(orgId: string) {
  const s = session();
  if (!s) throw new GMError("Tu sesión terminó.");
  if (!roleIn(overlay(), s.userId, orgId)) throw new GMError("No perteneces a ese negocio.");
  setSession({ ...s, orgId });
}

export function register(input: unknown) {
  const p = RegistroSchema.safeParse(input);
  if (!p.success) throw new GMError("Revisa los campos marcados.", fieldErrors(p.error));
  const o = structuredClone(overlay());
  if (allUsers(o).some((u) => u.email === p.data.email)) throw new GMError("Ese correo ya tiene una cuenta en esta demo.", { email: "Ya registrado" });
  const user: User = { id: nextId(o, "u"), name: p.data.name, email: p.data.email };
  const org: Org = { id: nextId(o, "org"), name: p.data.business, giro: p.data.giro, plan: p.data.plan, tz: "America/Mazatlan", createdAt: new Date().toISOString() };
  o.users.push(user);
  o.orgs.push(org);
  o.members = [...allMembers(o), { orgId: org.id, userId: user.id, role: "owner", joinedAt: new Date().toISOString() }];
  write(o);
  setSession({ userId: user.id, orgId: org.id });
}

/* ---------- sales ---------- */
export function createSale(input: unknown) {
  const { o, s, org, role } = ctx("sales.create");
  void role;
  const p = SaleSchema.safeParse(input);
  if (!p.success) throw new GMError("Revisa los campos marcados.", fieldErrors(p.error));
  const ds = dataset(o, org.id);
  if (p.data.day > ds.today) throw new GMError("La fecha no puede ser futura.", { day: "Fecha futura" });
  const [h, m] = p.data.time.split(":").map(Number);
  const soldAt = zonedToUtc(p.data.day, h * 60 + m, org.tz);
  if (Date.parse(soldAt) > Date.now() + 60_000) throw new GMError("La hora no puede ser futura.", { time: "Hora futura" });
  const items = p.data.items.map((it) => {
    const prod = ds.products.find((x) => x.id === it.productId && x.active);
    if (!prod) throw new GMError("Uno de los productos ya no existe.");
    return { productId: prod.id, name: prod.name, categoryId: prod.categoryId, qty: it.qty, unitPrice: prod.price };
  });
  const subtotal = items.reduce((a, x) => a + x.qty * x.unitPrice, 0);
  const n = structuredClone(o);
  const sale: Sale = {
    id: nextId(n, "s"), orgId: org.id, folio: nextFolio(ds.sales, org.name),
    soldAt, day: localDay(soldAt, org.tz), status: p.data.status, channel: p.data.channel,
    discount: Math.round((subtotal * p.data.discountPct) / 100), items, createdBy: s.userId,
  };
  n.sales.push(sale);
  write(n);
  return sale;
}

export function setSaleStatus(saleId: string, status: SaleStatus) {
  const { o, org } = ctx("sales.status");
  const sale = dataset(o, org.id).sales.find((x) => x.id === saleId);
  if (!sale) throw new GMError("Esa venta no existe en este negocio.");
  const n = structuredClone(o);
  n.saleStatus[saleId] = status;
  write(n);
}

export interface ImportResult { sales: number; rows: number; products: number; errors: { line: number; msg: string }[] }

/** Import sales from a CSV. All-or-nothing: if any row fails, nothing is saved. */
export function importCsv(text: string, dryRun = false): ImportResult {
  const { o, s, org } = ctx("sales.import");
  const rows = parseCsv(text);
  if (rows.length < 2) throw new GMError("El archivo está vacío o no tiene encabezados.");
  const head = rows[0].map((h) => h.trim().toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/\s+/g, "_"));
  for (const req of ["fecha", "folio", "producto", "cantidad", "precio_unitario"]) {
    if (!head.includes(req)) throw new GMError(`Falta la columna «${req}». Descarga la plantilla para ver el formato.`);
  }
  if (rows.length > 5001) throw new GMError("Máximo 5,000 filas por archivo en la demo.");
  const ds = dataset(o, org.id);
  const n = structuredClone(o);
  const errors: ImportResult["errors"] = [];
  const cats = new Map(ds.categories.map((c) => [c.name.toLowerCase(), c.id]));
  const prods = new Map(ds.products.map((p) => [p.name.toLowerCase(), p]));
  const existingFolios = new Set(ds.sales.map((x) => x.folio));
  const groups = new Map<string, Sale>();
  let newProducts = 0;

  rows.slice(1).forEach((r, idx) => {
    const line = idx + 2;
    const obj = Object.fromEntries(head.map((h, i) => [h, (r[i] ?? "").trim()]));
    const p = CsvRowSchema.safeParse(obj);
    if (!p.success) { errors.push({ line, msg: Object.entries(fieldErrors(p.error)).map(([k, v]) => `${k}: ${v}`).join(" · ") }); return; }
    const d = p.data;
    if (d.fecha > ds.today) { errors.push({ line, msg: "fecha: es futura" }); return; }
    if (existingFolios.has(d.folio)) { errors.push({ line, msg: `folio: ${d.folio} ya existe en este negocio` }); return; }
    let catId = cats.get((d.categoria || "Sin categoría").toLowerCase());
    if (!catId) {
      catId = nextId(n, "cat");
      const name = d.categoria || "Sin categoría";
      n.categories.push({ id: catId, orgId: org.id, name });
      cats.set(name.toLowerCase(), catId);
    }
    let prod = prods.get(d.producto.toLowerCase());
    if (!prod) {
      prod = { id: nextId(n, "p"), orgId: org.id, categoryId: catId, name: d.producto, sku: `IMP-${String(n.seq).padStart(4, "0")}`, price: d.precio_unitario, active: true };
      n.products.push(prod);
      prods.set(d.producto.toLowerCase(), prod);
      newProducts++;
    }
    let sale = groups.get(d.folio);
    if (!sale) {
      const [hh, mm] = (d.hora || "12:00").split(":").map(Number);
      const soldAt = zonedToUtc(d.fecha, hh * 60 + mm, org.tz);
      sale = {
        id: nextId(n, "s"), orgId: org.id, folio: d.folio, soldAt, day: d.fecha,
        status: (d.estado || "pagada") as SaleStatus, channel: (d.canal || "tienda") as Sale["channel"],
        discount: 0, items: [], createdBy: s.userId,
      };
      groups.set(d.folio, sale);
    } else if (sale.day !== d.fecha) { errors.push({ line, msg: `folio ${d.folio}: la fecha no coincide con su primera fila` }); return; }
    const same = sale.items.find((x) => x.productId === prod.id && x.unitPrice === d.precio_unitario);
    if (same) same.qty += d.cantidad;
    else sale.items.push({ productId: prod.id, name: prod.name, categoryId: prod.categoryId, qty: d.cantidad, unitPrice: d.precio_unitario });
  });

  const res: ImportResult = { sales: groups.size, rows: rows.length - 1, products: newProducts, errors };
  if (errors.length || dryRun) return res;
  n.sales.push(...groups.values());
  write(n);
  return res;
}

/* ---------- catalog ---------- */
export function saveProduct(input: unknown, id?: string) {
  const { o, org } = ctx("products.edit");
  const p = ProductSchema.safeParse(input);
  if (!p.success) throw new GMError("Revisa los campos marcados.", fieldErrors(p.error));
  const ds = dataset(o, org.id);
  if (!ds.categories.some((c) => c.id === p.data.categoryId)) throw new GMError("Esa categoría no existe.");
  const n = structuredClone(o);
  if (id) {
    const prod = ds.products.find((x) => x.id === id);
    if (!prod) throw new GMError("Ese producto no existe en este negocio.");
    const own = n.products.find((x) => x.id === id);
    if (own) Object.assign(own, p.data);
    else n.productPatch[id] = { ...n.productPatch[id], name: p.data.name, price: p.data.price };
  } else {
    if (ds.products.some((x) => x.sku.toLowerCase() === p.data.sku.toLowerCase())) throw new GMError("Ese SKU ya existe.", { sku: "Ya existe" });
    n.products.push({ id: nextId(n, "p"), orgId: org.id, active: true, ...p.data });
  }
  write(n);
}
export function setProductActive(id: string, active: boolean) {
  const { o, org } = ctx("products.edit");
  if (!dataset(o, org.id).products.some((x) => x.id === id)) throw new GMError("Ese producto no existe en este negocio.");
  const n = structuredClone(o);
  const own = n.products.find((x) => x.id === id);
  if (own) own.active = active; else n.productPatch[id] = { ...n.productPatch[id], active };
  write(n);
}
export function addCategory(name: string) {
  const { o, org } = ctx("products.edit");
  const clean = name.trim();
  if (clean.length < 2 || clean.length > 40) throw new GMError("El nombre debe tener de 2 a 40 caracteres.");
  const ds = dataset(o, org.id);
  if (ds.categories.some((c) => c.name.toLowerCase() === clean.toLowerCase())) throw new GMError("Esa categoría ya existe.");
  const n = structuredClone(o);
  const id = nextId(n, "cat");
  n.categories.push({ id, orgId: org.id, name: clean });
  write(n);
  return id;
}

/* ---------- members ---------- */
function requireUsersPlan(planUsers: boolean) {
  if (!planUsers) throw new GMError("La gestión de usuarios está disponible desde el plan Business.");
}
export function inviteMember(input: unknown) {
  const { o, org, plan } = ctx("members.manage");
  requireUsersPlan(plan.users);
  const p = MemberSchema.safeParse(input);
  if (!p.success) throw new GMError("Revisa los campos marcados.", fieldErrors(p.error));
  const n = structuredClone(o);
  let user = allUsers(n).find((u) => u.email === p.data.email);
  if (user && roleIn(n, user.id, org.id)) throw new GMError("Esa persona ya es miembro.", { email: "Ya es miembro" });
  if (!user) { user = { id: nextId(n, "u"), name: p.data.name, email: p.data.email }; n.users.push(user); }
  n.members = [...allMembers(n), { orgId: org.id, userId: user.id, role: p.data.role, joinedAt: new Date().toISOString(), invited: true }];
  write(n);
}
export function setMemberRole(userId: string, role: Role) {
  const { o, s, org, plan, role: mine } = ctx("members.manage");
  requireUsersPlan(plan.users);
  const target = roleIn(o, userId, org.id);
  if (!target) throw new GMError("Esa persona no es miembro de este negocio.");
  if (userId === s.userId) throw new GMError("No puedes cambiar tu propio rol.");
  if (mine !== "owner" && (target === "owner" || role === "owner")) throw new GMError("Solo un Owner puede asignar o quitar el rol Owner.");
  const owners = allMembers(o).filter((m) => m.orgId === org.id && m.role === "owner").length;
  if (target === "owner" && role !== "owner" && owners <= 1) throw new GMError("El negocio debe conservar al menos un Owner.");
  const n = structuredClone(o);
  n.members = allMembers(n).map((m) => (m.orgId === org.id && m.userId === userId ? { ...m, role } : m));
  write(n);
}
export function removeMember(userId: string) {
  const { o, s, org, plan, role: mine } = ctx("members.manage");
  requireUsersPlan(plan.users);
  const target = roleIn(o, userId, org.id);
  if (!target) throw new GMError("Esa persona no es miembro de este negocio.");
  if (userId === s.userId) throw new GMError("No puedes quitarte a ti mismo.");
  if (target === "owner" && mine !== "owner") throw new GMError("Solo un Owner puede quitar a otro Owner.");
  const n = structuredClone(o);
  n.members = allMembers(n).filter((m) => !(m.orgId === org.id && m.userId === userId));
  write(n);
}

/* ---------- settings ---------- */
export function updateOrg(input: unknown) {
  const { o, org } = ctx("settings.edit");
  const p = OrgSchema.safeParse(input);
  if (!p.success) throw new GMError("Revisa los campos marcados.", fieldErrors(p.error));
  const n = structuredClone(o);
  const own = n.orgs.find((x) => x.id === org.id);
  if (own) Object.assign(own, p.data); else n.orgPatch[org.id] = { ...n.orgPatch[org.id], ...p.data };
  write(n);
}
export function setPlan(plan: PlanId) {
  const { o, org } = ctx("org.plan");
  if (!PLANES[plan]) throw new GMError("Plan no válido.");
  const n = structuredClone(o);
  const own = n.orgs.find((x) => x.id === org.id);
  if (own) own.plan = plan; else n.orgPatch[org.id] = { ...n.orgPatch[org.id], plan };
  write(n);
}

/* ---------- reports ---------- */
export function logReport(r: Omit<ReportRecord, "id" | "orgId" | "createdAt" | "createdBy">) {
  const { o, s, org, plan } = ctx("reports.export");
  if (!plan.export.includes(r.format)) throw new GMError(`Tu plan no incluye exportación ${r.format.toUpperCase()}.`);
  const n = structuredClone(o);
  n.reports.push({ ...r, id: nextId(n, "r"), orgId: org.id, createdAt: new Date().toISOString(), createdBy: s.userId });
  n.reports = n.reports.slice(-200);
  write(n);
}
/** Checks a PDF/CSV export is allowed right now (role + plan) without writing. */
export function assertExport(format: "csv" | "pdf") {
  const { plan } = ctx("reports.export");
  if (!plan.export.includes(format)) throw new GMError(`Tu plan no incluye exportación ${format.toUpperCase()}.`);
}

export function resetDemo() {
  const s = session();
  localStorage.removeItem(KEY);
  lastRaw = null;
  dsCache = null;
  hookCache = null;
  if (s && !DEMO_USERS.some((u) => u.id === s.userId)) localStorage.removeItem(SKEY);
  emit();
}

/** Demo sign-in by email (no passwords in the demo). */
export function userByEmail(email: string) {
  const e = email.trim().toLowerCase();
  return allUsers(overlay()).find((u) => u.email === e);
}
