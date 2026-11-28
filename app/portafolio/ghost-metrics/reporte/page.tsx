"use client";

// Print-ready report. Opened in its own tab; the browser's "Save as PDF"
// produces the file. It re-checks session, role and plan on its own, because
// anyone can type this URL.
import Link from "next/link";
import { useEffect, useMemo } from "react";
import { BASE, CANALES, entero, PLANES, pesos } from "../_lib/data";
import { horaLocal, isDay, localDay, rangoTexto } from "../_lib/dates";
import { Lockup } from "../_lib/logos";
import { buildReport, REPORTES } from "../_lib/reports";
import { clampRange, useGM } from "../_lib/store";
import type { Channel, ReportKind } from "../_lib/types";
import { useSearch } from "../_lib/ui";

export default function Reporte() {
  const gm = useGM();
  const search = useSearch();
  const params = useMemo(() => new URLSearchParams(search), [search]);

  const view = useMemo(() => {
    if (!gm.ready || !params) return { state: "loading" as const };
    if (!gm.org || !gm.data) return { state: "error" as const, msg: "Inicia sesión en la demo para ver este reporte." };
    if (!gm.can("reports.export")) return { state: "error" as const, msg: "Tu rol no puede generar reportes." };
    if (!PLANES[gm.org.plan].export.includes("pdf")) return { state: "error" as const, msg: "La exportación PDF está en el plan Business." };
    const kind = params.get("kind") as ReportKind;
    const from = params.get("from") ?? "";
    const to = params.get("to") ?? "";
    const canal = (params.get("canal") ?? "") as Channel | "";
    if (!(kind in REPORTES) || !isDay(from) || !isDay(to) || from > to || (canal && !(canal in CANALES))) return { state: "error" as const, msg: "Los parámetros del reporte no son válidos." };
    const range = clampRange({ from, to }, gm.org.plan, gm.data.today);
    return { state: "ok" as const, kind, range, canal, built: buildReport(kind, gm.data, range, canal) };
  }, [gm, params]);

  const auto = params.get("auto") !== "0";
  useEffect(() => {
    if (view.state === "ok" && auto) {
      const t = setTimeout(() => window.print(), 600);
      return () => clearTimeout(t);
    }
  }, [view.state, auto]);

  if (view.state !== "ok") {
    return (
      <div className="gm-report">
        <div className="gm-report-in">
          <p>{view.state === "loading" ? "Preparando reporte…" : view.msg}</p>
          {view.state === "error" && <Link href={`${BASE}/login`} style={{ textDecoration: "underline" }}>Ir a la demo</Link>}
        </div>
      </div>
    );
  }
  const { built: b, range, canal } = view;
  const org = gm.org!;
  const now = new Date().toISOString();
  const big = b.rows.length > 400;

  return (
    <>
      <div className="gm-report-bar">
        <span className="gm-small">Vista de impresión · elige «Guardar como PDF» en el diálogo de impresión.</span>
        <button className="gm-btn gm-btn-pri gm-btn-sm" onClick={() => window.print()}>Imprimir / Guardar PDF</button>
      </div>
      <div className="gm-report">
        <div className="gm-report-in">
          <header className="gm-report-head">
            <div style={{ display: "grid", gap: 10 }}>
              <Lockup mono />
              <h1>{b.title}</h1>
              <p style={{ fontSize: 13, color: "#444" }}>{org.name} · {rangoTexto(range.from, range.to)}{canal ? ` · Canal: ${CANALES[canal]}` : ""}</p>
            </div>
            <div className="meta">
              Generado el {localDay(now, org.tz)} a las {horaLocal(now, org.tz)}<br />
              por {gm.user?.name}<br />
              Zona horaria: {org.tz}
            </div>
          </header>
          <div className="gm-report-kpis">
            <div><span>Ingresos (sin IVA)</span><b>{pesos(b.summary.revenue)}</b></div>
            <div><span>Pedidos pagados</span><b>{entero(b.summary.orders)}</b></div>
            <div><span>Unidades</span><b>{entero(b.summary.units)}</b></div>
            <div><span>Ticket promedio</span><b>{pesos(b.summary.aov)}</b></div>
          </div>
          <table>
            <thead><tr>{b.headers.map((h, i) => <th key={h} className={b.align[i] === "r" ? "num" : undefined}>{h}</th>)}</tr></thead>
            <tbody>
              {(big ? b.rows.slice(0, 400) : b.rows).map((r, i) => (
                <tr key={i}>{r.map((c, j) => <td key={j} className={b.align[j] === "r" ? "num" : undefined}>{c}</td>)}</tr>
              ))}
            </tbody>
          </table>
          {big && <p style={{ fontSize: 12 }}>Se muestran 400 de {entero(b.rows.length)} filas. Descarga el CSV para tener el detalle completo.</p>}
          <p className="gm-report-foot">
            Ingresos = ventas pagadas, con descuentos aplicados y sin IVA. Pendientes, canceladas y reembolsadas no suman.
            GhostMetrics es un producto ficticio: este reporte usa datos simulados de la demo.
          </p>
        </div>
      </div>
    </>
  );
}
