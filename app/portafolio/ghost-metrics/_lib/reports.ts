// Report definitions. CSV and PDF are built from the same rows, so both
// formats always agree with each other and with the dashboard.
import { CANALES, ESTADOS, pesos2 } from "./data";
import { byCategory, byProduct, inRange, saleNet, series, summarize } from "./metrics";
import { horaLocal } from "./dates";
import type { Dataset } from "./store";
import type { Channel, Range, ReportKind } from "./types";

export const REPORTES: Record<ReportKind, { name: string; desc: string }> = {
  ventas: { name: "Ventas detalladas", desc: "Una fila por venta, con estado, canal e importe." },
  productos: { name: "Rendimiento por producto", desc: "Unidades, pedidos, ingresos y participación de cada producto." },
  categorias: { name: "Rendimiento por categoría", desc: "Ingresos y participación de cada categoría." },
  diario: { name: "Resumen diario", desc: "Pedidos e ingresos de cada día del periodo." },
};

export interface Built {
  title: string;
  headers: string[];
  align: ("l" | "r")[];
  rows: string[][]; // display (PDF)
  csv: (string | number)[][]; // raw (CSV): pesos with 2 decimals, no currency symbol
  summary: ReturnType<typeof summarize>;
}

const money = (c: number) => (c / 100).toFixed(2);

export function buildReport(kind: ReportKind, ds: Dataset, r: Range, channel?: Channel | ""): Built {
  const sales = inRange(ds.sales, r).filter((s) => !channel || s.channel === channel);
  const summary = summarize(sales);
  const title = REPORTES[kind].name;
  if (kind === "ventas") {
    return {
      title, summary,
      headers: ["Folio", "Fecha", "Hora", "Canal", "Estado", "Artículos", "Importe sin IVA"],
      align: ["l", "l", "l", "l", "l", "r", "r"],
      rows: sales.map((s) => [s.folio, s.day, horaLocal(s.soldAt, ds.org.tz), CANALES[s.channel], ESTADOS[s.status], String(s.items.reduce((a, x) => a + x.qty, 0)), pesos2(saleNet(s))]),
      csv: sales.map((s) => [s.folio, s.day, horaLocal(s.soldAt, ds.org.tz), s.channel, s.status, s.items.reduce((a, x) => a + x.qty, 0), money(saleNet(s))]),
    };
  }
  if (kind === "productos") {
    const rows = byProduct(sales);
    return {
      title, summary,
      headers: ["Producto", "Unidades", "Pedidos", "Ingresos sin IVA", "Participación"],
      align: ["l", "r", "r", "r", "r"],
      rows: rows.map((x) => [x.name, String(x.units), String(x.orders), pesos2(x.revenue), `${(x.share * 100).toFixed(1)} %`]),
      csv: rows.map((x) => [x.name, x.units, x.orders, money(x.revenue), (x.share * 100).toFixed(2)]),
    };
  }
  if (kind === "categorias") {
    const rows = byCategory(sales, ds.catNames);
    return {
      title, summary,
      headers: ["Categoría", "Unidades", "Pedidos", "Ingresos sin IVA", "Participación"],
      align: ["l", "r", "r", "r", "r"],
      rows: rows.map((x) => [x.name, String(x.units), String(x.orders), pesos2(x.revenue), `${(x.share * 100).toFixed(1)} %`]),
      csv: rows.map((x) => [x.name, x.units, x.orders, money(x.revenue), (x.share * 100).toFixed(2)]),
    };
  }
  const days = series(sales, r, "dia", "revenue");
  return {
    title, summary,
    headers: ["Fecha", "Pedidos", "Ingresos sin IVA", "Ticket promedio"],
    align: ["l", "r", "r", "r"],
    rows: days.map((d) => [d.key, String(d.orders), pesos2(d.revenue), d.orders ? pesos2(Math.round(d.revenue / d.orders)) : "—"]),
    csv: days.map((d) => [d.key, d.orders, money(d.revenue), d.orders ? money(Math.round(d.revenue / d.orders)) : ""]),
  };
}

export const csvHeaders = (kind: ReportKind) =>
  ({
    ventas: ["folio", "fecha", "hora", "canal", "estado", "articulos", "importe_sin_iva"],
    productos: ["producto", "unidades", "pedidos", "ingresos_sin_iva", "participacion_pct"],
    categorias: ["categoria", "unidades", "pedidos", "ingresos_sin_iva", "participacion_pct"],
    diario: ["fecha", "pedidos", "ingresos_sin_iva", "ticket_promedio"],
  })[kind];
