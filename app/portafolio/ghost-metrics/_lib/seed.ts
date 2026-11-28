// Deterministic demo data. Every visitor sees the same history because each
// calendar day is generated from hash(org seed, day): the past never changes,
// and "today" fills up hour by hour. Nothing here is a hard-coded total — the
// dashboard computes every number from these records.
import { addDays, localClock, todayIn, zonedToUtc } from "./dates";
import type { Category, Channel, Member, Org, Product, Sale, SaleItem, SaleStatus, User } from "./types";

/* ---------- PRNG ---------- */
function hash(s: string) {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619);
  return h >>> 0;
}
function mulberry32(a: number) {
  return () => {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
function pick<T>(r: () => number, items: T[], weights: number[]) {
  let x = r() * weights.reduce((a, b) => a + b, 0);
  for (let i = 0; i < items.length; i++) if ((x -= weights[i]) < 0) return items[i];
  return items[items.length - 1];
}

/* ---------- demo people & businesses ---------- */
export const DEMO_USERS: User[] = [
  { id: "u-alex", name: "Alex Ramírez", email: "alex@tostadonayar.demo" },
  { id: "u-mariana", name: "Mariana Ochoa", email: "mariana@tostadonayar.demo" },
  { id: "u-luis", name: "Luis Cervantes", email: "luis@tostadonayar.demo" },
  { id: "u-sofia", name: "Sofía Peña", email: "sofia@tostadonayar.demo" },
];

const HISTORY_DAYS = 760; // ~25 months, so a 12-month period still has a previous one

interface Spec {
  org: Org;
  prefix: string;
  perDay: number; // average paid orders per day today
  growth: number; // orders now vs. the start of the history
  weekday: number[]; // Sun..Sat multipliers
  season: (day: string) => number;
  hours: number[]; // 24 weights
  channels: [Channel, number][];
  priceChangeAgo: number; // days ago the list prices went up ~8 %
  cats: { id: string; name: string; products: [string, number, number][] }[]; // [name, price MXN, popularity]
}

const evening = [0, 0, 0, 0, 0, 0, 0.2, 0.6, 1.2, 1.8, 2.2, 2.4, 2.6, 2.4, 2.2, 2.0, 2.0, 2.3, 2.8, 3.2, 3.4, 3.0, 2.0, 0.8];
const buenFin = (day: string) => {
  // Buen Fin: the weekend before the third Monday of November (Fri–Mon).
  const y = Number(day.slice(0, 4));
  const nov1 = new Date(Date.UTC(y, 10, 1)).getUTCDay();
  const firstMon = 1 + ((8 - nov1) % 7);
  const thirdMon = firstMon + 14;
  const d = Number(day.slice(8, 10));
  return day.slice(5, 7) === "11" && d >= thirdMon - 3 && d <= thirdMon ? 1.9 : 1;
};

const SPECS: Spec[] = [
  {
    org: { id: "org-tostado", name: "Tostado Nayar", giro: "Café de especialidad en línea", plan: "business", tz: "America/Mazatlan", createdAt: "2024-09-02T16:00:00.000Z", seed: 6 },
    prefix: "TN",
    perDay: 30,
    growth: 1.45,
    weekday: [0.85, 1.05, 1.0, 1.0, 1.05, 1.15, 0.95],
    season: (d) => {
      const m = d.slice(5, 7);
      return (m === "12" ? 1.35 : m === "01" ? 0.8 : m === "08" ? 0.9 : 1) * buenFin(d);
    },
    hours: evening,
    channels: [["tienda", 62], ["marketplace", 23], ["redes", 15]],
    priceChangeAgo: 190,
    cats: [
      { id: "grano", name: "Café en grano", products: [["Nayarit Altura 250 g", 165, 9], ["Veracruz Lavado 250 g", 175, 5], ["Chiapas Natural 250 g", 189, 4], ["Blend Casa 1 kg", 520, 2]] },
      { id: "molido", name: "Café molido", products: [["Nayarit Altura molido 250 g", 159, 8], ["Descafeinado molido 250 g", 169, 2], ["Drip bags (10 pzas)", 129, 7]] },
      { id: "metodos", name: "Métodos y accesorios", products: [["Prensa francesa 600 ml", 480, 1.2], ["Filtros V60 (100 pzas)", 115, 2.4], ["Taza esmaltada", 140, 2]] },
      { id: "snacks", name: "Snacks", products: [["Galletas de avena", 65, 4], ["Granola con cacao", 98, 3]] },
    ],
  },
  {
    org: { id: "org-bruma", name: "Bruma Velas", giro: "Velas y aromas artesanales", plan: "professional", tz: "America/Mazatlan", createdAt: "2025-01-15T17:00:00.000Z", seed: 11 },
    prefix: "BV",
    perDay: 9,
    growth: 1.2,
    weekday: [1.1, 0.85, 0.9, 0.95, 1.0, 1.15, 1.25],
    season: (d) => {
      const md = d.slice(5);
      const m = d.slice(5, 7);
      const fiesta = (md >= "02-08" && md <= "02-14") || (md >= "05-03" && md <= "05-10") ? 1.8 : 1;
      return (m === "12" ? 1.5 : 1) * fiesta * buenFin(d);
    },
    hours: evening,
    channels: [["redes", 48], ["tienda", 37], ["mostrador", 15]],
    priceChangeAgo: 120,
    cats: [
      { id: "velas", name: "Velas", products: [["Vela soya lavanda", 220, 6], ["Vela soya vainilla", 220, 5], ["Vela de masaje", 280, 2]] },
      { id: "difusores", name: "Difusores", products: [["Difusor de varitas 120 ml", 340, 3], ["Repuesto difusor", 190, 2]] },
      { id: "regalo", name: "Cajas de regalo", products: [["Caja Calma", 590, 1.5], ["Caja Mini", 360, 1.6]] },
    ],
  },
  {
    org: { id: "org-pixel", name: "Taller Pixel", giro: "Impresión y regalos personalizados", plan: "starter", tz: "America/Mexico_City", createdAt: "2025-06-01T15:00:00.000Z", seed: 23 },
    prefix: "TP",
    perDay: 6,
    growth: 1.3,
    weekday: [0.4, 1.15, 1.15, 1.1, 1.15, 1.2, 0.85],
    season: (d) => (d.slice(5, 7) === "12" ? 1.4 : d.slice(5, 7) === "05" ? 1.3 : 1),
    hours: [0, 0, 0, 0, 0, 0, 0, 0, 0.5, 2, 2.6, 2.8, 2.6, 2.2, 2.2, 2.4, 2.4, 2.2, 1.8, 1.2, 0.6, 0.2, 0, 0],
    channels: [["mostrador", 55], ["redes", 35], ["tienda", 10]],
    priceChangeAgo: 60,
    cats: [
      { id: "tazas", name: "Tazas", products: [["Taza sublimada", 160, 6], ["Taza mágica", 210, 2]] },
      { id: "textil", name: "Textil", products: [["Playera estampada", 260, 4], ["Bolsa de manta", 120, 3]] },
      { id: "papel", name: "Papelería", products: [["Stickers (hoja)", 45, 5], ["Tarjetas de presentación 100", 290, 2]] },
    ],
  },
];

export const DEMO_ORGS: Org[] = SPECS.map((s) => s.org);
export const DEMO_MEMBERS: Member[] = [
  { orgId: "org-tostado", userId: "u-alex", role: "owner", joinedAt: "2024-10-07T16:00:00Z" },
  { orgId: "org-tostado", userId: "u-mariana", role: "admin", joinedAt: "2024-11-18T17:30:00Z" },
  { orgId: "org-tostado", userId: "u-luis", role: "analyst", joinedAt: "2025-06-02T15:10:00Z" },
  { orgId: "org-tostado", userId: "u-sofia", role: "viewer", joinedAt: "2026-02-23T18:45:00Z" },
  { orgId: "org-bruma", userId: "u-alex", role: "owner", joinedAt: "2025-03-11T16:20:00Z" },
  { orgId: "org-pixel", userId: "u-alex", role: "owner", joinedAt: "2025-09-29T19:05:00Z" },
];

export function seedCatalog(orgId: string): { categories: Category[]; products: Product[] } {
  const s = SPECS.find((x) => x.org.id === orgId);
  if (!s) return { categories: [], products: [] };
  const categories: Category[] = s.cats.map((c) => ({ id: `${orgId}:${c.id}`, orgId, name: c.name }));
  const products: Product[] = s.cats.flatMap((c, ci) =>
    c.products.map(([name, price], pi) => ({
      id: `${orgId}:${c.id}:${pi}`,
      orgId,
      categoryId: categories[ci].id,
      name,
      sku: `${s.prefix}-${c.id.slice(0, 3).toUpperCase()}-${String(pi + 1).padStart(2, "0")}`,
      price: price * 100,
      active: true,
    })),
  );
  return { categories, products };
}

const cache = new Map<string, { key: string; sales: Sale[] }>();

/** Seeded sales for one org, oldest first, up to the current local hour. */
export function seedSales(orgId: string): Sale[] {
  const s = SPECS.find((x) => x.org.id === orgId);
  if (!s) return [];
  const tz = s.org.tz;
  const today = todayIn(tz);
  const hourKey = new Date().toISOString().slice(0, 13);
  const hit = cache.get(orgId);
  if (hit?.key === hourKey) return hit.sales;

  const { products } = seedCatalog(orgId);
  const weights = s.cats.flatMap((c) => c.products.map((p) => p[2]));
  const nowLocal = localClock(new Date().toISOString(), tz);
  const out: Sale[] = [];
  let folio = 10421;

  for (let i = HISTORY_DAYS - 1; i >= 0; i--) {
    const day = addDays(today, -i);
    const r = mulberry32(hash(`${s.org.seed}|${day}`));
    const t = 1 - i / HISTORY_DAYS; // 0 → 1 across the history
    const trend = 1 / s.growth + (1 - 1 / s.growth) * t;
    const mean = s.perDay * trend * s.weekday[new Date(`${day}T12:00:00Z`).getUTCDay()] * s.season(day) * (0.8 + r() * 0.4);
    const n = Math.max(0, Math.round(mean + (r() - 0.5) * Math.sqrt(mean) * 2));
    const oldPrices = i > s.priceChangeAgo;
    const hours: number[] = [];
    for (let k = 0; k < n; k++) hours.push(pick(r, [...Array(24).keys()], s.hours) * 60 + Math.floor(r() * 60));
    hours.sort((a, b) => a - b);
    const midnight = Date.parse(zonedToUtc(day, 0, tz)); // seeded zones have no DST, one offset per day is exact

    for (const minute of hours) {
      if (i === 0 && minute > nowLocal.hour * 60 + nowLocal.minute) break;
      const lines = pick(r, [1, 2, 3], [62, 28, 10]);
      const items: SaleItem[] = [];
      for (let l = 0; l < lines; l++) {
        const p = pick(r, products, weights);
        const existing = items.find((x) => x.productId === p.id);
        const qty = pick(r, [1, 2, 3], [78, 18, 4]);
        if (existing) { existing.qty += qty; continue; }
        const unitPrice = oldPrices ? Math.round((p.price * 0.92) / 500) * 500 : p.price;
        items.push({ productId: p.id, name: p.name, categoryId: p.categoryId, qty, unitPrice });
      }
      const subtotal = items.reduce((a, x) => a + x.qty * x.unitPrice, 0);
      const discount = r() < 0.12 ? Math.round(subtotal * 0.1) : 0;
      const x = r();
      const status: SaleStatus =
        i <= 2 && x < 0.12 ? "pendiente" : x > 0.975 ? "reembolsada" : x > 0.94 ? "cancelada" : "pagada";
      folio++;
      out.push({
        id: `${orgId}:${day}:${minute}:${folio}`,
        orgId,
        folio: `${s.prefix}-${folio}`,
        soldAt: new Date(midnight + minute * 60_000).toISOString(),
        day,
        status,
        channel: pick(r, s.channels.map((c) => c[0]), s.channels.map((c) => c[1])),
        discount,
        items,
      });
    }
  }
  cache.set(orgId, { key: hourKey, sales: out });
  return out;
}
