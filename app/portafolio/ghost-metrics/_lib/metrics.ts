// Every number on the dashboard comes from here. Pure functions over Sale
// records, so the same rules can be checked in isolation and moved to SQL
// later without changing meaning.
//
// Rules (also documented in the case study):
// · Revenue = paid sales only, line subtotal minus the order discount, before IVA.
// · Pending, cancelled and refunded sales never count as revenue.
// · Orders = paid sales. Units = items in paid sales. Ticket = revenue ÷ orders.
// · Money is integer centavos; an order discount is split across its lines with
//   largest-remainder rounding, so per-product totals add up to the exact total.
// · A period is a set of org-local days; the comparison is the period of the
//   same length right before it.
import { addDays, DIAS, fechaCorta, localClock, mesCorto, monthStart, spanDays, weekStart } from "./dates";
import type { Range, Sale } from "./types";

export const lineTotal = (s: Sale) => s.items.reduce((a, x) => a + x.qty * x.unitPrice, 0);
export const saleNet = (s: Sale) => lineTotal(s) - s.discount;
export const isRevenue = (s: Sale) => s.status === "pagada";

export const inRange = (sales: Sale[], r: Range) => sales.filter((s) => s.day >= r.from && s.day <= r.to);

export function previousRange(r: Range): Range {
  const n = spanDays(r.from, r.to);
  return { from: addDays(r.from, -n), to: addDays(r.from, -1) };
}

/** Relative change, or null when there is nothing to compare against (never ±∞). */
export const delta = (cur: number, prev: number) => (prev === 0 ? null : (cur - prev) / prev);

export interface Summary {
  revenue: number;
  orders: number;
  units: number;
  aov: number;
  pending: number;
  pendingAmount: number;
  cancelled: number;
  refunded: number;
  refundedAmount: number;
  all: number;
}

export function summarize(sales: Sale[]): Summary {
  const o: Summary = { revenue: 0, orders: 0, units: 0, aov: 0, pending: 0, pendingAmount: 0, cancelled: 0, refunded: 0, refundedAmount: 0, all: sales.length };
  for (const s of sales) {
    if (s.status === "pagada") {
      o.revenue += saleNet(s);
      o.orders++;
      for (const x of s.items) o.units += x.qty;
    } else if (s.status === "pendiente") {
      o.pending++;
      o.pendingAmount += saleNet(s);
    } else if (s.status === "cancelada") o.cancelled++;
    else { o.refunded++; o.refundedAmount += saleNet(s); }
  }
  o.aov = o.orders ? Math.round(o.revenue / o.orders) : 0;
  return o;
}

/* ---------- time series ---------- */
export type Gran = "dia" | "semana" | "mes";
export type Metric = "revenue" | "orders" | "aov" | "units";

const bucketOf = (day: string, g: Gran) => (g === "dia" ? day : g === "semana" ? weekStart(day) : monthStart(day));
export const bucketLabel = (key: string, g: Gran) => (g === "mes" ? mesCorto(key) : fechaCorta(key));

/** Bucket keys covering the range, in order (first/last may be partial). */
export function buckets(r: Range, g: Gran): string[] {
  const out: string[] = [];
  let last = "";
  for (let d = r.from; d <= r.to; d = addDays(d, 1)) {
    const b = bucketOf(d, g);
    if (b !== last) { out.push(b); last = b; }
  }
  return out;
}

export interface Point { key: string; label: string; value: number; orders: number; revenue: number }

export function series(sales: Sale[], r: Range, g: Gran, metric: Metric): Point[] {
  const keys = buckets(r, g);
  const acc = new Map(keys.map((k) => [k, { revenue: 0, orders: 0, units: 0 }]));
  for (const s of sales) {
    if (!isRevenue(s) || s.day < r.from || s.day > r.to) continue;
    const a = acc.get(bucketOf(s.day, g));
    if (!a) continue;
    a.revenue += saleNet(s);
    a.orders++;
    for (const x of s.items) a.units += x.qty;
  }
  return keys.map((k) => {
    const a = acc.get(k)!;
    const value =
      metric === "revenue" ? a.revenue : metric === "orders" ? a.orders : metric === "units" ? a.units : a.orders ? Math.round(a.revenue / a.orders) : 0;
    return { key: k, label: bucketLabel(k, g), value, orders: a.orders, revenue: a.revenue };
  });
}

export interface ComparePoint { label: string; cur: number; prev: number | null; curKey: string; prevKey: string | null }

/** Current vs previous period aligned bucket by bucket (day 1 with day 1…). */
export function compareSeries(sales: Sale[], r: Range, g: Gran, metric: Metric): ComparePoint[] {
  const cur = series(sales, r, g, metric);
  const prev = series(sales, previousRange(r), g, metric);
  // Align from the end so the latest buckets line up when bucket counts differ.
  const off = prev.length - cur.length;
  return cur.map((p, i) => {
    const q = prev[i + off];
    return { label: p.label, cur: p.value, prev: q ? q.value : null, curKey: p.key, prevKey: q?.key ?? null };
  });
}

/* ---------- breakdowns ---------- */

/** Split an order discount across lines; the parts always sum to the discount. */
export function allocate(s: Sale): number[] {
  const totals = s.items.map((x) => x.qty * x.unitPrice);
  const sum = totals.reduce((a, b) => a + b, 0);
  if (!s.discount || !sum) return totals;
  const raw = totals.map((t) => (t * s.discount) / sum);
  const parts = raw.map(Math.floor);
  let rest = s.discount - parts.reduce((a, b) => a + b, 0);
  raw.map((v, i) => [v - Math.floor(v), i] as const).sort((a, b) => b[0] - a[0]).forEach(([, i]) => { if (rest-- > 0) parts[i]++; });
  return totals.map((t, i) => t - parts[i]);
}

export interface Row { id: string; name: string; revenue: number; units: number; orders: number; share: number }

function breakdown(sales: Sale[], keyOf: (s: Sale, i: number) => [string, string]): Row[] {
  const m = new Map<string, Row>();
  let total = 0;
  for (const s of sales) {
    if (!isRevenue(s)) continue;
    const nets = allocate(s);
    const seen = new Set<string>();
    s.items.forEach((x, i) => {
      const [id, name] = keyOf(s, i);
      let row = m.get(id);
      if (!row) { row = { id, name, revenue: 0, units: 0, orders: 0, share: 0 }; m.set(id, row); }
      row.revenue += nets[i];
      row.units += x.qty;
      if (!seen.has(id)) { row.orders++; seen.add(id); }
      total += nets[i];
    });
  }
  const rows = [...m.values()].sort((a, b) => b.revenue - a.revenue);
  for (const r of rows) r.share = total ? r.revenue / total : 0;
  return rows;
}

export const byProduct = (sales: Sale[]) => breakdown(sales, (s, i) => [s.items[i].productId, s.items[i].name]);
export const byCategory = (sales: Sale[], names: Map<string, string>) =>
  breakdown(sales, (s, i) => [s.items[i].categoryId, names.get(s.items[i].categoryId) ?? "Sin categoría"]);

export function byChannel(sales: Sale[]) {
  const m = new Map<string, { revenue: number; orders: number }>();
  let total = 0;
  for (const s of sales) {
    if (!isRevenue(s)) continue;
    const a = m.get(s.channel) ?? { revenue: 0, orders: 0 };
    a.revenue += saleNet(s);
    a.orders++;
    total += saleNet(s);
    m.set(s.channel, a);
  }
  return [...m.entries()].map(([id, a]) => ({ id, ...a, share: total ? a.revenue / total : 0 })).sort((a, b) => b.revenue - a.revenue);
}

/** Paid orders by weekday (Mon first) × hour, org-local. */
export function heatmap(sales: Sale[], tz: string) {
  const grid = Array.from({ length: 7 }, () => new Array(24).fill(0) as number[]);
  for (const s of sales) {
    if (!isRevenue(s)) continue;
    const { hour, weekday } = localClock(s.soldAt, tz);
    grid[(weekday + 6) % 7][hour]++;
  }
  return { grid, days: [1, 2, 3, 4, 5, 6, 0].map((d) => DIAS[d]) };
}

/** Day buckets for a month, weeks up to ~4 months, months beyond. */
export const autoGran = (days: number): Gran => (days <= 45 ? "dia" : days <= 140 ? "semana" : "mes");
