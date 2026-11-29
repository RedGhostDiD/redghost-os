"use client";

// GhostBooking — simulated backend. The seeded tenants regenerate from a fixed
// seed; what the visitor changes is saved in their own localStorage. The rules
// mirror the production design (docs/ghostbooking/arquitectura.md):
//  1. Isolation: every read goes through dataset(orgId). There is no query
//     across businesses, and the public page only gets the public subset.
//  2. Authorization: every mutation re-checks the role matrix and the plan,
//     even when the UI already hid the button (in Supabase: RLS + RPC checks).
//  3. The engine suggests, the write decides: bookings re-validate the exact
//     slot inside a lock (navigator.locks), like the exclusion constraint does.
import { useSyncExternalStore } from "react";
import {
  can, normalizarTelefono, PLANES, TRANSICIONES, VIVOS,
  type Bloqueo, type Cliente, type Empleado, type Estado, type Mesa, type Miembro, type Org, type Origen, type Permiso,
  type PlanId, type Reserva, type Role, type Sector, type Servicio, type Usuario,
} from "./data";
import { diaLocal, disponibilidad, instante, sumarDias, validar, type Consulta, type Horario, type Semanal } from "./motor";
import { DEMO_MEMBERS, DEMO_ORGS, DEMO_USERS, SEED_EMPLEADOS, SEED_MESAS, SEED_SERVICIOS, seedBloqueos, seedClientes, seedReservas } from "./seed";

const KEY = "gb-state-v1";
const SKEY = "gb-session-v1";

interface Overlay {
  users: Usuario[];
  orgs: Org[];
  orgPatch: Record<string, Partial<Org>>;
  members: Miembro[] | null;
  servicios: Servicio[];
  servicioPatch: Record<string, Partial<Servicio>>;
  empleados: Empleado[];
  empleadoPatch: Record<string, Partial<Empleado>>;
  mesas: Mesa[];
  mesaPatch: Record<string, Partial<Mesa>>;
  clientes: Cliente[];
  clientePatch: Record<string, Partial<Cliente>>;
  fusion: Record<string, string>; // merged customer -> survivor
  reservas: Reserva[];
  reservaEdit: Record<string, Reserva>; // seeded bookings the visitor changed
  bloqueos: Bloqueo[];
  borrados: string[]; // seeded blocks the visitor removed
  seq: number;
}
export interface Session { userId: string; orgId: string }

const EMPTY: Overlay = {
  users: [], orgs: [], orgPatch: {}, members: null, servicios: [], servicioPatch: {}, empleados: [], empleadoPatch: {},
  mesas: [], mesaPatch: {}, clientes: [], clientePatch: {}, fusion: {}, reservas: [], reservaEdit: {}, bloqueos: [], borrados: [], seq: 1,
};

export class GBError extends Error {
  fields?: Record<string, string>;
  code?: string;
  constructor(msg: string, fields?: Record<string, string>, code?: string) { super(msg); this.fields = fields; this.code = code; }
}

/* ---------------------------------------------------------------- raw storage */

const listeners = new Set<() => void>();
const emit = () => listeners.forEach((l) => l());
function subscribe(cb: () => void) {
  listeners.add(cb);
  const on = (e: StorageEvent) => { if (e.key === KEY || e.key === SKEY) cb(); };
  window.addEventListener("storage", on);
  // statuses follow the clock (a confirmed visit becomes "in service"), so tick once a minute
  const t = window.setInterval(cb, 60_000);
  return () => { listeners.delete(cb); window.removeEventListener("storage", on); window.clearInterval(t); };
}
const read = (k: string) => { try { return localStorage.getItem(k); } catch { return null; } };
const minuto = () => Math.floor(Date.now() / 60_000);
const snap = () => `${read(KEY) ?? ""}\u0000${read(SKEY) ?? ""}\u0000${minuto()}`;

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
  catch { throw new GBError("El navegador no tiene espacio para guardar más datos de la demo. Restablece la demo en Configuración."); }
  emit();
}
/** Copy-on-write: mutations work on a fresh copy of the latest overlay. */
const fresh = (): Overlay => structuredClone(overlay());
function session(): Session | null {
  try { const s = read(SKEY); return s ? (JSON.parse(s) as Session) : null; } catch { return null; }
}
function setSession(s: Session | null) {
  if (s) localStorage.setItem(SKEY, JSON.stringify(s)); else localStorage.removeItem(SKEY);
  emit();
}
const nextId = (o: Overlay, p: string) => `${p}-${Date.now().toString(36)}-${(o.seq++).toString(36)}`;

/* ---------------------------------------------------------------- directory */

const allUsers = (o: Overlay) => [...DEMO_USERS, ...o.users];
const allMembers = (o: Overlay) => o.members ?? DEMO_MEMBERS;
const allOrgs = (o: Overlay) => [...DEMO_ORGS, ...o.orgs].map((x) => ({ ...x, ...o.orgPatch[x.id] }) as Org);
const orgById = (o: Overlay, id: string) => allOrgs(o).find((x) => x.id === id);
const miembro = (o: Overlay, userId: string, orgId: string) => allMembers(o).find((m) => m.userId === userId && m.orgId === orgId);
export const orgsOf = (userId: string) => {
  const o = overlay();
  return allMembers(o).filter((m) => m.userId === userId).map((m) => ({ org: orgById(o, m.orgId)!, role: m.role })).filter((x) => x.org);
};

/* ---------------------------------------------------------------- per-org dataset */

export interface Dataset {
  org: Org;
  servicios: Servicio[];
  empleados: Empleado[];
  mesas: Mesa[];
  clientes: Cliente[];
  reservas: Reserva[]; // sorted by start
  bloqueos: Bloqueo[];
  hoy: string;
  ahora: number;
}
const merge = <T extends { id: string; orgId: string }>(seed: readonly T[], extra: readonly T[], patch: Record<string, Partial<T>>, orgId: string) =>
  [...seed.filter((x) => x.orgId === orgId), ...extra.filter((x) => x.orgId === orgId)].map((x) => (patch[x.id] ? { ...x, ...patch[x.id] } : x));

const seedCache = new Map<string, Reserva[]>();
function seeded(orgId: string, hoy: string, ahora: number) {
  // seeds only depend on the original catalog, so editing a service never rewrites history
  const k = `${orgId}|${Math.floor(ahora / 60_000)}`;
  let hit = seedCache.get(k);
  if (!hit) {
    const base = DEMO_ORGS.find((x) => x.id === orgId);
    hit = base ? seedReservas(base, hoy, ahora, SEED_SERVICIOS.filter((s) => s.orgId === orgId), SEED_EMPLEADOS.filter((e) => e.orgId === orgId), SEED_MESAS.filter((m) => m.orgId === orgId), seedBloqueos(orgId, hoy)) : [];
    seedCache.clear();
    seedCache.set(k, hit);
  }
  return hit;
}

let dsCache: { key: string; ds: Dataset } | null = null;
function dataset(o: Overlay, orgId: string): Dataset {
  const key = `${orgId}|${minuto()}|${lastRaw}`;
  if (dsCache?.key === key) return dsCache.ds;
  const org = orgById(o, orgId)!;
  const ahora = Date.now();
  const hoy = diaLocal(ahora, org.tz);
  const fusion = (id: string) => { let x = id; for (let i = 0; i < 5 && o.fusion[x]; i++) x = o.fusion[x]; return x; };

  const clientes = [...seedClientes(orgId), ...o.clientes.filter((c) => c.orgId === orgId)]
    .filter((c) => !o.fusion[c.id])
    .map((c) => (o.clientePatch[c.id] ? { ...c, ...o.clientePatch[c.id] } : c));
  const reservas = [...seeded(orgId, hoy, ahora).map((r) => o.reservaEdit[r.id] ?? r), ...o.reservas.filter((r) => r.orgId === orgId)]
    .map((r) => {
      const c = fusion(r.clienteId);
      // gb.expire_pending(): a request nobody confirmed before its start time expires
      const vencida = r.estado === "pending" && r.desde <= ahora;
      return c !== r.clienteId || vencida ? { ...r, clienteId: c, estado: vencida ? ("expired" as Estado) : r.estado } : r;
    })
    .sort((a, b) => a.desde - b.desde);
  const ds: Dataset = {
    org,
    servicios: merge(SEED_SERVICIOS, o.servicios, o.servicioPatch, orgId),
    empleados: merge(SEED_EMPLEADOS, o.empleados, o.empleadoPatch, orgId),
    mesas: merge(SEED_MESAS, o.mesas, o.mesaPatch, orgId),
    clientes,
    reservas,
    bloqueos: [...(org.seed ? seedBloqueos(orgId, hoy) : []).filter((b) => !o.borrados.includes(b.id)), ...o.bloqueos.filter((b) => b.orgId === orgId)],
    hoy,
    ahora,
  };
  dsCache = { key, ds };
  return ds;
}

/* ---------------------------------------------------------------- the availability query */

export interface Pedido { servicioId: string; dia: string; empleadoId?: string | null; personas?: number; excluir?: string; panel?: boolean }

export function consulta(ds: Dataset, p: Pedido): Consulta | null {
  const s = ds.servicios.find((x) => x.id === p.servicioId && x.activo);
  if (!s) return null;
  const vivos = ds.reservas.filter((r) => VIVOS.includes(r.estado) && r.id !== p.excluir);
  const ocupado = (pred: (r: Reserva) => boolean) => vivos.filter(pred).map((r) => ({ desde: r.desde, hasta: r.bloqueaHasta }));
  const candidatos =
    ds.org.modo === "staff"
      ? ds.empleados
          .filter((e) => e.activo && (!s.empleados?.length || s.empleados.includes(e.id)) && (!p.empleadoId || e.id === p.empleadoId))
          .map((e) => ({ id: e.id, nombre: e.nombre, horario: e.horario, descansos: e.descansos, ocupado: [...ocupado((r) => r.empleadoId === e.id), ...ds.bloqueos.filter((b) => b.empleadoId === e.id)] }))
      : ds.mesas
          .filter((m) => m.activa && (!s.zona || m.zona === s.zona))
          .map((m) => ({ id: m.id, nombre: m.nombre, capacidad: m.capacidad, ocupado: ocupado((r) => r.mesaId === m.id) }));
  return {
    dia: p.dia, tz: ds.org.tz, ahora: ds.ahora, negocio: ds.org.horario, bloqueos: ds.bloqueos.filter((b) => !b.empleadoId),
    paso: ds.org.reglas.paso,
    anticipacion: p.panel ? 0 : ds.org.reglas.anticipacion,
    diasMax: p.panel ? 365 : ds.org.reglas.diasMax,
    duracion: s.minutos, buffer: s.buffer, modo: ds.org.modo, candidatos, personas: p.personas ?? 1,
  };
}
export function horarios(ds: Dataset, p: Pedido): Horario[] {
  const q = consulta(ds, p);
  return q ? disponibilidad(q) : [];
}

/* ---------------------------------------------------------------- hooks */

export interface GB {
  ready: boolean;
  session: Session | null;
  user?: Usuario;
  org?: Org;
  role?: Role;
  miembro?: Miembro;
  data?: Dataset;
  orgs: { org: Org; role: Role }[];
  can: (p: Permiso) => boolean;
}
let hookCache: { key: string; gb: GB } | null = null;
function compute(): GB {
  const o = overlay();
  const s = session();
  const key = `${lastRaw}|${JSON.stringify(s)}|${minuto()}`;
  if (hookCache?.key === key) return hookCache.gb;
  const m = s ? miembro(o, s.userId, s.orgId) : undefined;
  const org = m ? orgById(o, m.orgId) : undefined;
  let data = org ? dataset(o, org.id) : undefined;
  // RLS for the employee role: only their own appointments and those customers
  if (data && m?.role === "employee") {
    const reservas = data.reservas.filter((r) => r.empleadoId === m.empleadoId);
    const ids = new Set(reservas.map((r) => r.clienteId));
    data = { ...data, reservas, clientes: data.clientes.filter((c) => ids.has(c.id)) };
  }
  const gb: GB = {
    ready: true,
    session: s,
    user: s ? allUsers(o).find((u) => u.id === s.userId) : undefined,
    org, role: m?.role, miembro: m, data,
    orgs: s ? orgsOf(s.userId) : [],
    can: (p) => can(m?.role, p),
  };
  hookCache = { key, gb };
  return gb;
}
const SERVER: GB = { ready: false, session: null, orgs: [], can: () => false };

export function useGB(): GB {
  const s = useSyncExternalStore(subscribe, snap, () => "");
  return s === "" ? SERVER : compute();
}
export function useSignedIn() {
  const raw = useSyncExternalStore(subscribe, () => read(SKEY), () => null);
  return !!raw;
}

/** What a business's public page may know: catalog and free times, never customers. */
export interface Publico {
  ready: boolean;
  org?: Org;
  servicios: Servicio[];
  empleados: Pick<Empleado, "id" | "nombre" | "puesto" | "foto">[];
  zonas: string[];
  hoy: string;
  horarios: (p: Pedido) => Horario[];
}
const NO_PUBLICO: Publico = { ready: false, servicios: [], empleados: [], zonas: [], hoy: "", horarios: () => [] };
let pubCache: { key: string; p: Publico } | null = null;
function publico(slug: string): Publico {
  const o = overlay();
  const key = `${slug}|${lastRaw}|${minuto()}`;
  if (pubCache?.key === key) return pubCache.p;
  const org = allOrgs(o).find((x) => x.slug === slug);
  let p: Publico = { ...NO_PUBLICO, ready: true };
  if (org) {
    const ds = dataset(o, org.id);
    p = {
      ready: true, org,
      servicios: ds.servicios.filter((x) => x.activo),
      empleados: ds.empleados.filter((e) => e.activo).map(({ id, nombre, puesto, foto }) => ({ id, nombre, puesto, foto })),
      zonas: [...new Set(ds.mesas.filter((m) => m.activa).map((m) => m.zona))],
      hoy: ds.hoy,
      horarios: (q) => horarios(ds, q),
    };
  }
  pubCache = { key, p };
  return p;
}
export function usePublico(slug: string): Publico {
  const s = useSyncExternalStore(subscribe, snap, () => "");
  return s === "" ? NO_PUBLICO : publico(slug);
}

/* ---------------------------------------------------------------- guards */

function ctx(p?: Permiso) {
  const o = fresh();
  const s = session();
  if (!s) throw new GBError("Tu sesión terminó. Vuelve a entrar.");
  const m = miembro(o, s.userId, s.orgId);
  if (!m) throw new GBError("No perteneces a este negocio.");
  if (p && !can(m.role, p)) throw new GBError("Tu rol no tiene permiso para esta acción.");
  const org = orgById(o, s.orgId)!;
  const user = allUsers(o).find((u) => u.id === s.userId)!;
  return { o, s, m, org, user, plan: PLANES[org.plan], ds: dataset(o, org.id) };
}

/** Serialize booking writes across tabs, like a row lock would. */
async function conCandado<T>(fn: () => T): Promise<T> {
  if (typeof navigator !== "undefined" && "locks" in navigator) return navigator.locks.request("gb-reservas", async () => fn());
  return fn();
}

function mesDe(ms: number, tz: string) { return diaLocal(ms, tz).slice(0, 7); }
function nextFolio(o: Overlay, org: Org, ahora: number) {
  const d = diaLocal(ahora, org.tz);
  const pre = `GB-${d.slice(2, 4)}${d.slice(5, 7)}-`;
  let max = 3200; // seeded folios use 0100–3199
  for (const r of o.reservas) if (r.orgId === org.id && r.folio.startsWith(pre)) max = Math.max(max, Number(r.folio.slice(pre.length)));
  return `${pre}${String(max + 1).padStart(4, "0")}`;
}
function limiteMensual(ds: Dataset) {
  const lim = PLANES[ds.org.plan].reservasMes;
  if (lim === null) return;
  const mes = mesDe(ds.ahora, ds.org.tz);
  const usadas = ds.reservas.filter((r) => mesDe(r.creado, ds.org.tz) === mes).length;
  if (usadas >= lim) throw new GBError(`Este negocio llegó a las ${lim} reservaciones de su plan este mes.`, undefined, "plan_limit");
}

interface DatosCliente { nombre: string; telefono: string; email?: string }
function validarCliente(c: DatosCliente, telefonoObligatorio = true) {
  const f: Record<string, string> = {};
  const nombre = c.nombre.trim().replace(/\s+/g, " ");
  if (nombre.length < 3) f.nombre = "Escribe tu nombre completo.";
  else if (nombre.length > 80) f.nombre = "El nombre es demasiado largo.";
  const telefono = c.telefono.trim() ? normalizarTelefono(c.telefono) : null;
  if (c.telefono.trim() && !telefono) f.telefono = "Escribe un teléfono de 10 dígitos.";
  else if (telefonoObligatorio && !telefono) f.telefono = "El teléfono es obligatorio para confirmarte.";
  const email = c.email?.trim() || undefined;
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) f.email = "Revisa el correo.";
  if (Object.keys(f).length) throw new GBError("Revisa los datos marcados.", f);
  return { nombre, telefono, email };
}
/** Upsert by phone, the way create_public_reservation does. */
function clientePorTelefono(o: Overlay, ds: Dataset, c: { nombre: string; telefono: string | null; email?: string }) {
  const hit = c.telefono ? ds.clientes.find((x) => x.telefono === c.telefono) : undefined;
  if (hit) {
    if (c.email && !hit.email) o.clientePatch[hit.id] = { ...o.clientePatch[hit.id], email: c.email };
    return hit.id;
  }
  const id = nextId(o, "c");
  o.clientes.push({ id, orgId: ds.org.id, nombre: c.nombre, telefono: c.telefono ?? "", email: c.email, creado: ds.ahora });
  return id;
}

/* ---------------------------------------------------------------- public booking */

export interface NuevaReserva {
  servicioId: string;
  empleadoId?: string | null;
  desde: number;
  personas?: number;
  nombre: string;
  telefono: string;
  email?: string;
  notas?: string;
}
export interface Comprobante { folio: string; estado: Estado; desde: number; hasta: number; recurso: string; servicio: string; personas: number }

function escribirReserva(o: Overlay, ds: Dataset, r: NuevaReserva, origen: Origen, por: string, estado: Estado): Comprobante {
  const s = ds.servicios.find((x) => x.id === r.servicioId && x.activo);
  if (!s) throw new GBError("Ese servicio ya no está disponible.", undefined, "service_not_found");
  const personas = Math.max(1, Math.min(r.personas ?? 1, ds.org.reglas.maxPersonas || 1));
  const dia = diaLocal(r.desde, ds.org.tz);
  const q = consulta(ds, { servicioId: s.id, dia, empleadoId: r.empleadoId, personas, panel: origen !== "web" })!;
  // same order as the SQL function: business hours first, then who is free
  const quien = validar(q, r.desde, r.empleadoId ?? undefined);
  if (!quien) {
    const abierto = disponibilidad({ ...q, candidatos: q.candidatos.map((c) => ({ ...c, ocupado: [] })) }).some((h) => h.desde === r.desde);
    throw abierto
      ? new GBError("Alguien acaba de ganar ese horario. Elige otro, por favor.", undefined, "slot_taken")
      : new GBError("Ese horario ya no está dentro del horario de atención.", undefined, "outside_hours");
  }
  const h = disponibilidad(q).find((x) => x.desde === r.desde)!;
  const clienteId = clientePorTelefono(o, ds, { nombre: r.nombre, telefono: normalizarTelefono(r.telefono), email: r.email });
  if (origen === "web") {
    const recientes = o.reservas.filter((x) => x.orgId === ds.org.id && x.clienteId === clienteId && x.estado === "pending" && ds.ahora - x.creado < 3_600_000);
    if (recientes.length >= 3) throw new GBError("Ya tienes varias solicitudes pendientes. Espera a que el negocio las confirme.", undefined, "too_many_pending");
  }
  const folio = nextFolio(o, ds.org, ds.ahora);
  const nueva: Reserva = {
    id: nextId(o, "r"), orgId: ds.org.id, folio, servicioId: s.id,
    ...(ds.org.modo === "staff" ? { empleadoId: quien } : { mesaId: quien }),
    clienteId, personas, desde: h.desde, hasta: h.hasta, bloqueaHasta: h.bloqueaHasta,
    estado, origen, notas: r.notas?.trim().slice(0, 300) || undefined, creado: ds.ahora,
    historial: [{ estado, en: ds.ahora, por }],
  };
  o.reservas.push(nueva);
  const recurso = ds.org.modo === "staff" ? ds.empleados.find((e) => e.id === quien)!.nombre : ds.mesas.find((m) => m.id === quien)!.nombre;
  return { folio, estado, desde: nueva.desde, hasta: nueva.hasta, recurso, servicio: s.nombre, personas };
}

/** create_public_reservation() */
export function reservarPublico(slug: string, r: NuevaReserva): Promise<Comprobante> {
  return conCandado(() => {
    const o = fresh();
    const org = allOrgs(o).find((x) => x.slug === slug);
    if (!org) throw new GBError("Este negocio no existe.");
    const datos = validarCliente(r);
    const ds = dataset(o, org.id);
    limiteMensual(ds);
    const c = escribirReserva(o, ds, { ...r, ...datos, telefono: datos.telefono! }, "web", "Cliente", org.reglas.confirmacion === "auto" ? "confirmed" : "pending");
    write(o);
    return c;
  });
}

export interface ReservaPublica extends Comprobante { id: string; puedeCancelar: boolean; limite: number }
/** Look up a booking with folio + phone (both must match; no customer list is ever exposed). */
export function buscarReserva(slug: string, folio: string, telefono: string): ReservaPublica | null {
  const o = overlay();
  const org = allOrgs(o).find((x) => x.slug === slug);
  const tel = normalizarTelefono(telefono);
  if (!org || !tel) return null;
  const ds = dataset(o, org.id);
  const r = ds.reservas.find((x) => x.folio === folio.trim().toUpperCase());
  if (!r || ds.clientes.find((c) => c.id === r.clienteId)?.telefono !== tel) return null;
  const s = ds.servicios.find((x) => x.id === r.servicioId);
  const limite = r.desde - org.reglas.cancelarHoras * 3_600_000;
  return {
    id: r.id, folio: r.folio, estado: r.estado, desde: r.desde, hasta: r.hasta, personas: r.personas, servicio: s?.nombre ?? "Servicio",
    recurso: r.empleadoId ? ds.empleados.find((e) => e.id === r.empleadoId)?.nombre ?? "" : ds.mesas.find((m) => m.id === r.mesaId)?.nombre ?? "",
    puedeCancelar: (r.estado === "pending" || r.estado === "confirmed") && ds.ahora < limite, limite,
  };
}
export function cancelarPublico(slug: string, folio: string, telefono: string) {
  const r = buscarReserva(slug, folio, telefono);
  if (!r) throw new GBError("No encontramos esa reservación.");
  if (!r.puedeCancelar) throw new GBError("Esta reservación ya no se puede cancelar en línea. Llama al negocio.");
  const o = fresh();
  guardarReserva(o, r.id, (x) => ({ ...x, estado: "cancelled", historial: [...x.historial, { estado: "cancelled", en: Date.now(), por: "Cliente", motivo: "Cancelada por el cliente en línea" }] }));
  write(o);
}

function guardarReserva(o: Overlay, id: string, fn: (r: Reserva) => Reserva) {
  const i = o.reservas.findIndex((x) => x.id === id);
  if (i >= 0) { o.reservas[i] = fn(o.reservas[i]); return o.reservas[i]; }
  const orgId = id.split("-").slice(0, 2).join("-");
  const base = o.reservaEdit[id] ?? dataset(o, orgId).reservas.find((x) => x.id === id);
  if (!base) throw new GBError("No encontramos esa reservación.");
  o.reservaEdit[id] = fn(base);
  return o.reservaEdit[id];
}

/* ---------------------------------------------------------------- session */

export function login(userId: string, orgId?: string) {
  const list = orgsOf(userId);
  if (!list.length) throw new GBError("Este usuario no pertenece a ningún negocio.");
  const target = orgId && list.some((x) => x.org.id === orgId) ? orgId : list[0].org.id;
  setSession({ userId, orgId: target });
}
export function loginEmail(email: string) {
  const u = allUsers(overlay()).find((x) => x.email.toLowerCase() === email.trim().toLowerCase());
  if (!u) throw new GBError("No hay una cuenta con ese correo en esta demo.", { email: "Usa uno de los usuarios de demostración o crea una cuenta." });
  login(u.id);
}
export function logout() { setSession(null); }
export function switchOrg(orgId: string) {
  const s = session();
  if (!s || !miembro(overlay(), s.userId, orgId)) throw new GBError("No perteneces a ese negocio.");
  setSession({ ...s, orgId });
}
export function resetDemo() {
  const s = session();
  localStorage.removeItem(KEY);
  if (s && !DEMO_USERS.some((u) => u.id === s.userId)) setSession(null);
  else emit();
}

const SECTOR_MODO: Record<Sector, Org["modo"]> = { barberia: "staff", consultorio: "staff", restaurante: "capacity", otro: "staff" };
export function registrar(d: { nombre: string; email: string; negocio: string; sector: Sector }) {
  const o = fresh();
  const f: Record<string, string> = {};
  const nombre = d.nombre.trim();
  const negocio = d.negocio.trim();
  const email = d.email.trim().toLowerCase();
  if (nombre.length < 3) f.nombre = "Escribe tu nombre.";
  if (negocio.length < 3) f.negocio = "Escribe el nombre del negocio.";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) f.email = "Revisa el correo.";
  else if (allUsers(o).some((u) => u.email.toLowerCase() === email)) f.email = "Ya hay una cuenta con ese correo.";
  if (Object.keys(f).length) throw new GBError("Revisa los datos marcados.", f);

  const base = negocio.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 40) || "negocio";
  let slug = base;
  for (let i = 2; allOrgs(o).some((x) => x.slug === slug); i++) slug = `${base}-${i}`;
  const userId = nextId(o, "u");
  const orgId = nextId(o, "org");
  const modo = SECTOR_MODO[d.sector];
  const horario: Semanal[] = [1, 2, 3, 4, 5].map((dia) => ({ dia, inicio: 540, fin: 1080 })).concat([{ dia: 6, inicio: 540, fin: 840 }]);
  o.users.push({ id: userId, nombre, email });
  o.orgs.push({
    id: orgId, slug, nombre: negocio, sector: d.sector, modo, tz: "America/Mazatlan", plan: modo === "capacity" ? "business" : "starter",
    direccion: "Tepic, Nayarit", telefono: "", descripcion: "", horario,
    reglas: { paso: modo === "capacity" ? 30 : 15, anticipacion: 60, diasMax: 30, confirmacion: "auto", cancelarHoras: 2, maxPersonas: modo === "capacity" ? 8 : 1 },
    tema: { fondo: "#0b0d0f", superficie: "#15191d", texto: "#f5f5f5", tenue: "#9aa6b4", acento: "#22d3ee", sobreAcento: "#0b0d0f", claro: false, fuente: "sans" },
    recurso: modo === "capacity" ? { uno: "Mesa", varios: "Mesas" } : { uno: "Profesional", varios: "Profesionales" },
    ticketPersona: modo === "capacity" ? 250 : undefined, seed: false,
  });
  let empleadoId: string | undefined;
  if (modo === "staff") {
    empleadoId = nextId(o, "e");
    o.empleados.push({ id: empleadoId, orgId, nombre, puesto: "Dueño", horario, descansos: [], activo: true });
    o.servicios.push({ id: nextId(o, "s"), orgId, nombre: "Cita", descripcion: "Servicio de 30 minutos.", minutos: 30, buffer: 0, precio: 200, activo: true });
  } else {
    for (const [i, cap] of [2, 2, 4, 4, 6].entries()) o.mesas.push({ id: nextId(o, "m"), orgId, nombre: `M${i + 1}`, zona: "Salón", capacidad: cap, activa: true });
    o.servicios.push({ id: nextId(o, "s"), orgId, nombre: "Mesa", descripcion: "La mesa se aparta 1 h 30 min.", minutos: 90, buffer: 15, precio: 0, activo: true, zona: "Salón" });
  }
  o.members = [...allMembers(o), { userId, orgId, role: "owner", empleadoId }];
  write(o);
  setSession({ userId, orgId });
  return slug;
}

/* ---------------------------------------------------------------- panel: reservations */

const persona = (c: ReturnType<typeof ctx>) => `${c.user.nombre.split(" ")[0]} (${c.m.role === "employee" ? "empleado" : c.m.role === "owner" ? "dueño" : "equipo"})`;

export function crearReserva(r: NuevaReserva & { origen: Exclude<Origen, "web" | "walk_in"> }): Promise<Comprobante> {
  return conCandado(() => {
    const c = ctx("reservations.write");
    const datos = validarCliente(r);
    limiteMensual(c.ds);
    const out = escribirReserva(c.o, c.ds, { ...r, ...datos, telefono: datos.telefono! }, r.origen, persona(c), "confirmed");
    write(c.o);
    return out;
  });
}

/** Someone walks in: start now (rounded down to 5 min) with whoever is free. */
export function llegadaSinCita(d: { servicioId: string; empleadoId?: string | null; personas?: number; nombre: string; telefono: string }): Promise<Comprobante> {
  return conCandado(() => {
    const c = ctx("attendance.write");
    const datos = validarCliente(d, false);
    const s = c.ds.servicios.find((x) => x.id === d.servicioId && x.activo);
    if (!s) throw new GBError("Elige un servicio.", { servicioId: "Elige un servicio." });
    const desde = Math.floor(c.ds.ahora / 300_000) * 300_000;
    const q = consulta(c.ds, { servicioId: s.id, dia: c.ds.hoy, empleadoId: d.empleadoId, personas: d.personas, panel: true })!;
    // walk-ins ignore the booking grid but not the rules: inside hours, nobody double-booked
    const quien = disponibilidad({ ...q, paso: 5, ahora: desde }).find((h) => h.desde === desde)?.candidatos[0];
    if (!quien) throw new GBError(c.ds.org.modo === "staff" ? "No hay nadie libre ahora para ese servicio. Agenda la siguiente hora disponible." : "No hay mesa libre para ese grupo ahora.", undefined, "slot_taken");
    const clienteId = clientePorTelefono(c.o, c.ds, { nombre: datos.nombre, telefono: datos.telefono, email: undefined });
    const nueva: Reserva = {
      id: nextId(c.o, "r"), orgId: c.org.id, folio: nextFolio(c.o, c.org, c.ds.ahora), servicioId: s.id,
      ...(c.org.modo === "staff" ? { empleadoId: quien } : { mesaId: quien }),
      clienteId, personas: Math.max(1, d.personas ?? 1), desde, hasta: desde + s.minutos * 60_000, bloqueaHasta: desde + (s.minutos + s.buffer) * 60_000,
      estado: "checked_in", origen: "walk_in", creado: c.ds.ahora, historial: [{ estado: "checked_in", en: c.ds.ahora, por: persona(c) }],
    };
    c.o.reservas.push(nueva);
    write(c.o);
    const recurso = c.org.modo === "staff" ? c.ds.empleados.find((e) => e.id === quien)!.nombre : c.ds.mesas.find((m) => m.id === quien)!.nombre;
    return { folio: nueva.folio, estado: nueva.estado, desde, hasta: nueva.hasta, recurso, servicio: s.nombre, personas: nueva.personas };
  });
}

/** set_reservation_status() */
export function cambiarEstado(id: string, estado: Estado, motivo?: string) {
  const c = ctx("reservations.status");
  const r = c.ds.reservas.find((x) => x.id === id);
  if (!r) throw new GBError("No encontramos esa reservación.");
  if (c.m.role === "employee" && r.empleadoId !== c.m.empleadoId) throw new GBError("Solo puedes cambiar tus propias citas.");
  if (!TRANSICIONES[r.estado].includes(estado)) throw new GBError("Ese cambio de estado no está permitido.");
  if (estado === "cancelled" && !motivo?.trim()) throw new GBError("Escribe el motivo de la cancelación.", { motivo: "Escribe el motivo." });
  if ((estado === "checked_in" || estado === "no_show") && !can(c.m.role, "attendance.write")) throw new GBError("Tu rol no registra llegadas.");
  if (estado === "no_show" && c.ds.ahora < r.desde) throw new GBError("Todavía no es la hora de la cita.");
  guardarReserva(c.o, id, (x) => ({ ...x, estado, historial: [...x.historial, { estado, en: Date.now(), por: persona(c), motivo: motivo?.trim() || undefined }] }));
  write(c.o);
}

export function moverReserva(id: string, desde: number, empleadoId?: string | null): Promise<void> {
  return conCandado(() => {
    const c = ctx("reservations.write");
    const r = c.ds.reservas.find((x) => x.id === id);
    if (!r) throw new GBError("No encontramos esa reservación.");
    if (r.estado !== "pending" && r.estado !== "confirmed") throw new GBError("Solo se mueven reservaciones pendientes o confirmadas.");
    const q = consulta(c.ds, { servicioId: r.servicioId, dia: diaLocal(desde, c.org.tz), empleadoId, personas: r.personas, excluir: id, panel: true });
    const quien = q && validar(q, desde, empleadoId ?? undefined);
    if (!q || !quien) throw new GBError("Ese horario no está libre.", undefined, "slot_taken");
    const h = disponibilidad(q).find((x) => x.desde === desde)!;
    guardarReserva(c.o, id, (x) => ({
      ...x, desde: h.desde, hasta: h.hasta, bloqueaHasta: h.bloqueaHasta,
      ...(c.org.modo === "staff" ? { empleadoId: quien } : { mesaId: quien }),
      historial: [...x.historial, { estado: x.estado, en: Date.now(), por: persona(c), motivo: "Cambio de horario" }],
    }));
    write(c.o);
  });
}

/* ---------------------------------------------------------------- panel: catalog, staff, customers, settings */

export function guardarServicio(s: Omit<Servicio, "id" | "orgId"> & { id?: string }) {
  const c = ctx("services.write");
  const f: Record<string, string> = {};
  if (s.nombre.trim().length < 3) f.nombre = "Escribe el nombre.";
  if (!(s.minutos >= 5 && s.minutos <= 480)) f.minutos = "Entre 5 y 480 minutos.";
  if (!(s.buffer >= 0 && s.buffer <= 120)) f.buffer = "Entre 0 y 120 minutos.";
  if (!(s.precio >= 0 && s.precio <= 100000)) f.precio = "Revisa el precio.";
  if (Object.keys(f).length) throw new GBError("Revisa los datos marcados.", f);
  const limpio = { ...s, nombre: s.nombre.trim(), descripcion: s.descripcion.trim() };
  if (s.id) {
    if (!c.ds.servicios.some((x) => x.id === s.id)) throw new GBError("Ese servicio no es de este negocio.");
    c.o.servicioPatch[s.id] = { ...c.o.servicioPatch[s.id], ...limpio };
  } else c.o.servicios.push({ ...limpio, id: nextId(c.o, "s"), orgId: c.org.id });
  write(c.o);
}

export function guardarEmpleado(e: Omit<Empleado, "id" | "orgId"> & { id?: string }) {
  const c = ctx("staff.write");
  if (e.nombre.trim().length < 3) throw new GBError("Revisa los datos marcados.", { nombre: "Escribe el nombre." });
  for (const v of [...e.horario, ...e.descansos]) if (!(v.fin > v.inicio)) throw new GBError("Cada horario debe terminar después de empezar.");
  const activos = c.ds.empleados.filter((x) => x.activo && x.id !== e.id).length + (e.activo ? 1 : 0);
  // gb.guard_employee_limit()
  if (c.plan.empleados !== null && activos > c.plan.empleados) throw new GBError(`Tu plan ${c.plan.nombre} permite ${c.plan.empleados} empleado${c.plan.empleados === 1 ? "" : "s"} activo${c.plan.empleados === 1 ? "" : "s"}. Cambia de plan para agregar más.`, undefined, "plan_limit");
  const limpio = { ...e, nombre: e.nombre.trim(), puesto: e.puesto.trim() };
  if (e.id) {
    if (!c.ds.empleados.some((x) => x.id === e.id)) throw new GBError("Ese empleado no es de este negocio.");
    c.o.empleadoPatch[e.id] = { ...c.o.empleadoPatch[e.id], ...limpio };
  } else c.o.empleados.push({ ...limpio, id: nextId(c.o, "e"), orgId: c.org.id });
  write(c.o);
}

export function guardarMesa(m: Omit<Mesa, "id" | "orgId"> & { id?: string }) {
  const c = ctx("staff.write");
  if (!m.nombre.trim()) throw new GBError("Revisa los datos marcados.", { nombre: "Escribe un nombre." });
  if (!(m.capacidad >= 1 && m.capacidad <= 30)) throw new GBError("Revisa los datos marcados.", { capacidad: "Entre 1 y 30 personas." });
  if (m.id) {
    if (!c.ds.mesas.some((x) => x.id === m.id)) throw new GBError("Esa mesa no es de este negocio.");
    c.o.mesaPatch[m.id] = { ...c.o.mesaPatch[m.id], ...m };
  } else c.o.mesas.push({ ...m, id: nextId(c.o, "m"), orgId: c.org.id });
  write(c.o);
}

export function crearBloqueo(b: { empleadoId?: string; dia: string; inicio: number; fin: number; motivo: string }) {
  const c = ctx("schedule.block");
  if (!(b.fin > b.inicio)) throw new GBError("La hora final debe ser después de la inicial.");
  if (!b.motivo.trim()) throw new GBError("Revisa los datos marcados.", { motivo: "Escribe el motivo." });
  if (b.empleadoId && !c.ds.empleados.some((e) => e.id === b.empleadoId)) throw new GBError("Ese empleado no es de este negocio.");
  const desde = instante(b.dia, b.inicio, c.org.tz);
  const hasta = instante(b.dia, b.fin, c.org.tz);
  const chocan = c.ds.reservas.filter((r) => VIVOS.includes(r.estado) && (!b.empleadoId || r.empleadoId === b.empleadoId) && r.desde < hasta && desde < r.bloqueaHasta).length;
  c.o.bloqueos.push({ id: nextId(c.o, "b"), orgId: c.org.id, empleadoId: b.empleadoId || undefined, desde, hasta, motivo: b.motivo.trim() });
  write(c.o);
  return chocan; // existing bookings stay; the UI tells the user to move them
}
export function borrarBloqueo(id: string) {
  const c = ctx("schedule.block");
  if (!c.ds.bloqueos.some((b) => b.id === id)) throw new GBError("Ese bloqueo no es de este negocio.");
  c.o.bloqueos = c.o.bloqueos.filter((b) => b.id !== id);
  if (!c.o.borrados.includes(id)) c.o.borrados.push(id);
  write(c.o);
}

export function guardarCliente(id: string, d: { nombre: string; telefono: string; email?: string; notas?: string }) {
  const c = ctx("customers.write");
  if (!c.ds.clientes.some((x) => x.id === id)) throw new GBError("Ese cliente no es de este negocio.");
  const v = validarCliente(d);
  const otro = c.ds.clientes.find((x) => x.id !== id && x.telefono === v.telefono);
  if (otro) throw new GBError("Revisa los datos marcados.", { telefono: `Ese teléfono ya es de ${otro.nombre}. Fusiona los dos registros.` });
  c.o.clientePatch[id] = { ...c.o.clientePatch[id], nombre: v.nombre, telefono: v.telefono!, email: v.email, notas: d.notas?.trim() || undefined };
  write(c.o);
}
/** merge_customers(): the survivor keeps its data and inherits the history. */
export function fusionarClientes(queda: string, sale: string) {
  const c = ctx("customers.write");
  const a = c.ds.clientes.find((x) => x.id === queda);
  const b = c.ds.clientes.find((x) => x.id === sale);
  if (!a || !b || a.id === b.id) throw new GBError("Elige dos clientes distintos de este negocio.");
  c.o.fusion[sale] = queda;
  if (!a.email && b.email) c.o.clientePatch[queda] = { ...c.o.clientePatch[queda], email: b.email };
  if (b.notas) c.o.clientePatch[queda] = { ...c.o.clientePatch[queda], notas: [a.notas, b.notas].filter(Boolean).join(" · ") };
  write(c.o);
}

const sinAcentos = (s: string) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().trim();
/** possible_duplicates(): same email, or one name contained in the other with matching first and last word. */
export function posiblesDuplicados(clientes: readonly Cliente[]) {
  const out: [Cliente, Cliente, string][] = [];
  for (let i = 0; i < clientes.length; i++) for (let j = i + 1; j < clientes.length; j++) {
    const a = clientes[i];
    const b = clientes[j];
    if (a.email && b.email && a.email.toLowerCase() === b.email.toLowerCase()) { out.push([a, b, "Mismo correo"]); continue; }
    const na = sinAcentos(a.nombre).split(" ");
    const nb = sinAcentos(b.nombre).split(" ");
    const [corto, largo] = na.length <= nb.length ? [na, nb] : [nb, na];
    if (corto.length >= 2 && corto.every((w, k) => largo[k] === w)) out.push([a, b, "Nombre muy parecido"]);
  }
  return out;
}

export function guardarNegocio(p: Partial<Pick<Org, "nombre" | "descripcion" | "telefono" | "direccion" | "horario" | "reglas">>) {
  const c = ctx("settings.write");
  if (p.nombre !== undefined && p.nombre.trim().length < 3) throw new GBError("Revisa los datos marcados.", { nombre: "Escribe el nombre del negocio." });
  if (p.telefono) { const t = normalizarTelefono(p.telefono); if (!t) throw new GBError("Revisa los datos marcados.", { telefono: "Escribe un teléfono de 10 dígitos." }); p = { ...p, telefono: t }; }
  if (p.horario) for (const v of p.horario) if (!(v.fin > v.inicio)) throw new GBError("Cada día abierto debe cerrar después de abrir.");
  if (p.reglas) {
    const r = p.reglas;
    if (![5, 10, 15, 20, 30, 60].includes(r.paso)) throw new GBError("El intervalo debe ser de 5, 10, 15, 20, 30 o 60 minutos.");
    if (r.diasMax < 1 || r.diasMax > 365 || r.anticipacion < 0 || r.anticipacion > 10080) throw new GBError("Revisa la anticipación y el horizonte de reserva.");
  }
  c.o.orgPatch[c.org.id] = { ...c.o.orgPatch[c.org.id], ...p };
  write(c.o);
}
export function cambiarPlan(plan: PlanId) {
  const c = ctx("billing.write");
  const nuevo = PLANES[plan];
  const activos = c.ds.empleados.filter((e) => e.activo).length;
  if (nuevo.empleados !== null && activos > nuevo.empleados) throw new GBError(`Tienes ${activos} empleados activos. ${nuevo.nombre} permite ${nuevo.empleados}: desactiva algunos antes de cambiar.`);
  if (c.org.modo === "capacity" && (plan === "starter" || plan === "professional")) throw new GBError("El modo por capacidad (mesas) necesita Business o Enterprise.");
  c.o.orgPatch[c.org.id] = { ...c.o.orgPatch[c.org.id], plan };
  write(c.o);
}

/* ---------------------------------------------------------------- helpers for pages */

export const diasDesde = (hoy: string, n: number) => Array.from({ length: n }, (_, i) => sumarDias(hoy, i));
