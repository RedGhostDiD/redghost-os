"use client";

import { useState } from "react";
import { BASE, CANALES, entero, pesos } from "../../_lib/data";
import { delta, inRange, summarize } from "../../_lib/metrics";
import { download, toCsv } from "../../_lib/csv";
import { fechaMedia, horaLocal, localDay, rangoTexto } from "../../_lib/dates";
import { IcDownload, IcLock, IcReports } from "../../_lib/icons";
import { buildReport, csvHeaders, REPORTES } from "../../_lib/reports";
import { useApp } from "../../_lib/Shell";
import { assertExport, logReport, useGM } from "../../_lib/store";
import type { Channel, Range, ReportKind } from "../../_lib/types";
import { Delta, Empty, Field, Locked, PeriodPicker, useAction, usePeriod } from "../../_lib/ui";

export default function Reportes() {
  const { org, plan, data, can } = useApp();
  const { reports, members } = useGM();
  const p = usePeriod(org.plan, data.today);
  const run = useAction();
  const [kind, setKind] = useState<ReportKind>("productos");
  const [channel, setChannel] = useState<Channel | "">("");
  const [cmp, setCmp] = useState(true);

  if (!can("reports.view")) {
    return <Locked title="Sin acceso a Reportes">Tu rol (Viewer) consulta la información, pero no genera reportes. Un Owner o Admin puede asignarte el rol Analyst.</Locked>;
  }

  const generate = (format: "csv" | "pdf", k: ReportKind = kind, r: Range = p.range, ch: Channel | "" = channel) => {
    run(() => {
      assertExport(format);
      if (format === "csv") {
        const b = buildReport(k, data, r, ch);
        const slug = org.name.toLowerCase().replace(/\s+/g, "-");
        download(`${k}-${slug}-${r.from}_${r.to}.csv`, toCsv(csvHeaders(k), b.csv));
      } else {
        const q = new URLSearchParams({ kind: k, from: r.from, to: r.to, ...(ch ? { canal: ch } : {}) });
        window.open(`${BASE}/reporte?${q}`, "_blank", "noopener");
      }
      logReport({ kind: k, from: r.from, to: r.to, format });
    }, format === "csv" ? "Reporte CSV descargado." : "Reporte listo para guardar como PDF.");
  };

  const formats: ("csv" | "pdf")[] = ["csv", "pdf"];
  const nameOf = (id: string) => members.find((m) => m.userId === id)?.user.name ?? "—";

  const built = buildReport(kind, data, p.range, channel);
  const prevSum = summarize(inRange(data.sales, p.prev).filter((s) => !channel || s.channel === channel));
  const showCmp = cmp && plan.compare;
  const kpis = [
    { label: "Ingresos", v: pesos(built.summary.revenue), d: delta(built.summary.revenue, prevSum.revenue) },
    { label: "Pedidos", v: entero(built.summary.orders), d: delta(built.summary.orders, prevSum.orders) },
    { label: "Unidades", v: entero(built.summary.units), d: delta(built.summary.units, prevSum.units) },
    { label: "Ticket promedio", v: pesos(built.summary.aov), d: delta(built.summary.aov, prevSum.aov) },
  ];

  return (
    <>
      <div className="gm-page-head">
        <div><h1>Reportes</h1><p>Configura un informe, revisa la vista previa y descárgalo.</p></div>
      </div>

      <div className="gm-report-split">
        <section className="gm-card gm-report-cfg" aria-label="Configuración del reporte">
          <div className="gm-card-head"><div><h2>Configuración</h2><p>Se calcula al momento con las ventas registradas.</p></div></div>
          <div className="gm-form">
            <div className="gm-field" role="radiogroup" aria-label="Tipo de reporte">
              <span>Tipo de reporte</span>
              <div className="gm-report-kinds">
                {(Object.keys(REPORTES) as ReportKind[]).map((k) => (
                  <button key={k} type="button" role="radio" aria-checked={kind === k} className="gm-plan-opt" data-on={kind === k} onClick={() => setKind(k)}>
                    <strong>{REPORTES[k].name}</strong>
                    <span className="gm-dim">{REPORTES[k].desc}</span>
                  </button>
                ))}
              </div>
            </div>
            <div className="gm-field"><span>Periodo</span><PeriodPicker plan={org.plan} today={data.today} align="left" /></div>
            <Field label={plan.customReports ? "Canal" : "Canal · reportes personalizados en Business"}>
              <select className="gm-select" value={channel} disabled={!plan.customReports} onChange={(e) => setChannel(e.target.value as Channel | "")}>
                <option value="">Todos los canales</option>
                {Object.entries(CANALES).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
              </select>
            </Field>
            <label className="gm-check-row">
              <input type="checkbox" checked={showCmp} disabled={!plan.compare} onChange={(e) => setCmp(e.target.checked)} />
              <span>Comparar con el periodo anterior{!plan.compare && <small> · plan Business</small>}</span>
            </label>
            <div className="gm-actions">
              {formats.map((f) => {
                const ok = plan.export.includes(f);
                return (
                  <button key={f} className={`gm-btn ${f === "pdf" ? "gm-btn-pri" : ""}`} disabled={!ok} onClick={() => generate(f)}
                    title={ok ? undefined : f === "csv" ? "Exportación CSV desde el plan Professional" : "Exportación PDF en el plan Business"}>
                    {ok ? <IcDownload className="gm-lock" /> : <IcLock className="gm-lock" />}Exportar {f.toUpperCase()}
                  </button>
                );
              })}
            </div>
            {!plan.export.length && <p className="gm-small gm-mute">Tu plan Starter no incluye exportación. Simula otro plan en Configuración para probarla.</p>}
            <p className="gm-small gm-mute">El PDF se abre en una pestaña nueva lista para imprimir: elige «Guardar como PDF».</p>
          </div>
        </section>

        <section className="gm-card gm-report-prev" aria-label="Vista previa del reporte">
          <div className="gm-card-head">
            <div><h2>{built.title}</h2><p>{org.name} · {rangoTexto(p.range.from, p.range.to)}{channel ? ` · ${CANALES[channel]}` : ""}</p></div>
            <span className="gm-badge plain">Vista previa</span>
          </div>
          <div className="gm-report-mini">
            {kpis.map((k) => (
              <div key={k.label}>
                <span>{k.label}</span>
                <b>{k.v}</b>
                {showCmp && <Delta value={k.d} />}
              </div>
            ))}
          </div>
          {built.rows.length ? (
            <div className="gm-table-wrap">
              <table className="gm-table">
                <thead><tr>{built.headers.map((h, i) => <th key={h} className={built.align[i] === "r" ? "r" : undefined}>{h}</th>)}</tr></thead>
                <tbody>
                  {built.rows.slice(0, 8).map((r, i) => (
                    <tr key={i}>{r.map((c, j) => <td key={j} className={built.align[j] === "r" ? "num" : j === 0 ? undefined : "gm-dim"}>{c}</td>)}</tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : <Empty icon={<IcReports />} title="Sin datos en este periodo">Prueba con otro periodo o canal.</Empty>}
          {built.rows.length > 8 && <p className="gm-table-foot">y {entero(built.rows.length - 8)} filas más en el archivo exportado</p>}
        </section>
      </div>

        <section className="gm-card">
          <div className="gm-card-head"><div><h2>Historial</h2><p>Reportes generados en este negocio</p></div></div>
          {reports.length ? (
            <ul className="gm-bars">
              {reports.slice(0, 12).map((r) => (
                <li key={r.id}>
                  <div className="gm-bars-row"><span>{REPORTES[r.kind].name}</span><span>{r.format.toUpperCase()}</span></div>
                  <div className="gm-bars-row gm-small">
                    <span className="gm-mute">{rangoTexto(r.from, r.to)} · {nameOf(r.createdBy)} · {fechaMedia(localDay(r.createdAt, org.tz))} {horaLocal(r.createdAt, org.tz)}</span>
                    <button className="gm-link" onClick={() => generate(r.format, r.kind, { from: r.from, to: r.to }, "")}>Otra vez</button>
                  </div>
                </li>
              ))}
            </ul>
          ) : (
            <Empty icon={<IcReports />} title="Sin reportes todavía">Los reportes que generes aparecen aquí para volver a descargarlos.</Empty>
          )}
        </section>
    </>
  );
}
