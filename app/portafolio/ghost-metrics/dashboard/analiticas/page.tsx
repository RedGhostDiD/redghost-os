"use client";

import { useMemo, useState } from "react";
import { CompareChart, fmtMetric, StackChart, seriesColor, type StackRow } from "../../_lib/charts";
import { pesos } from "../../_lib/data";
import { rangoTexto } from "../../_lib/dates";
import { autoGran, bucketLabel, buckets, byCategory, compareSeries, delta, heatmap, inRange, allocate, summarize, type Gran, type Metric } from "../../_lib/metrics";
import { PageHead, useApp } from "../../_lib/Shell";
import { Delta, Locked, RangeNote, usePeriod } from "../../_lib/ui";

const METRICS: { id: Metric; label: string }[] = [
  { id: "revenue", label: "Ingresos" },
  { id: "orders", label: "Pedidos" },
  { id: "aov", label: "Ticket promedio" },
  { id: "units", label: "Unidades" },
];
const GRANS: { id: Gran; label: string }[] = [
  { id: "dia", label: "Día" },
  { id: "semana", label: "Semana" },
  { id: "mes", label: "Mes" },
];

export default function Analiticas() {
  const { org, plan, data, can } = useApp();
  const p = usePeriod(org.plan, data.today);
  const [metric, setMetric] = useState<Metric>("revenue");
  const [granSel, setGran] = useState<Gran | null>(null);
  const gran = granSel ?? autoGran(p.days);
  const tooMany = gran === "dia" && p.days > 120;

  const v = useMemo(() => {
    const cur = inRange(data.sales, p.range);
    const prev = inRange(data.sales, p.prev);
    // Category stack: top 4 categories by revenue keep their color, the rest fold into "Otros".
    const cats = byCategory(cur, data.catNames);
    const top = cats.slice(0, 4);
    const series = [...top.map((c) => ({ id: c.id, name: c.name })), ...(cats.length > 4 ? [{ id: "otros", name: "Otros" }] : [])];
    const keys = buckets(p.range, gran === "dia" && p.days > 120 ? "semana" : gran);
    const g: Gran = gran === "dia" && p.days > 120 ? "semana" : gran;
    const rows = new Map<string, StackRow>(keys.map((k) => [k, { label: bucketLabel(k, g), ...Object.fromEntries(series.map((s) => [s.id, 0])) }]));
    const keyOf = (day: string) => { let k = keys[0]; for (const x of keys) { if (x <= day) k = x; else break; } return k; };
    for (const s of cur) {
      if (s.status !== "pagada") continue;
      const row = rows.get(keyOf(s.day))!;
      const nets = allocate(s);
      s.items.forEach((it, i) => {
        const id = top.some((t) => t.id === it.categoryId) ? it.categoryId : "otros";
        row[id] = (row[id] as number) + nets[i];
      });
    }
    return {
      a: summarize(cur), b: summarize(prev),
      line: compareSeries(data.sales, p.range, g, metric),
      stack: [...rows.values()], series, g,
      heat: heatmap(cur, org.tz),
    };
  }, [data, p.range, p.prev, p.days, gran, metric, org.tz]);

  if (!plan.analytics) {
    return <Locked title="Analíticas avanzadas" plan="professional">Tendencias por día, semana o mes, rendimiento por categoría y los horarios con más ventas. Disponible desde el plan Professional.</Locked>;
  }
  if (!can("analytics.view")) {
    return <Locked title="Sin acceso a Analíticas">Tu rol (Viewer) solo consulta el resumen, ventas y productos. Pide a un Owner o Admin que te asigne el rol Analyst.</Locked>;
  }

  const max = Math.max(1, ...v.heat.grid.flat());
  const rowsCmp: { label: string; m: Metric; a: number; b: number }[] = [
    { label: "Ingresos", m: "revenue", a: v.a.revenue, b: v.b.revenue },
    { label: "Pedidos", m: "orders", a: v.a.orders, b: v.b.orders },
    { label: "Unidades vendidas", m: "units", a: v.a.units, b: v.b.units },
    { label: "Ticket promedio", m: "aov", a: v.a.aov, b: v.b.aov },
  ];

  return (
    <>
      <PageHead title="Analíticas" sub="Tendencias y comportamiento de compra." />
      <RangeNote plan={org.plan} today={data.today} />

      <section className="gm-card">
        <div className="gm-card-head" style={{ flexWrap: "wrap" }}>
          <div className="gm-filters">
            <div className="gm-seg" role="group" aria-label="Indicador">
              {METRICS.map((m) => <button key={m.id} type="button" aria-pressed={metric === m.id} onClick={() => setMetric(m.id)}>{m.label}</button>)}
            </div>
            <div className="gm-seg" role="group" aria-label="Agrupar por">
              {GRANS.map((g) => <button key={g.id} type="button" aria-pressed={gran === g.id} onClick={() => setGran(g.id)}>{g.label}</button>)}
            </div>
          </div>
          <div className="gm-legend">
            <span><i style={{ borderColor: "#22D3EE" }} />Actual</span>
            {p.compare && <span><i className="dash" style={{ borderColor: "#3E8E9E" }} />Anterior</span>}
          </div>
        </div>
        {tooMany && <p className="gm-small gm-mute" style={{ marginBottom: 8 }}>Más de 120 días: se agrupa por semana para que la gráfica se pueda leer.</p>}
        <CompareChart data={v.line} metric={metric} compare={p.compare} curLabel="Actual" prevLabel="Anterior" />
      </section>

      <div className="gm-cols gm-cols-3-1">
        <section className="gm-card">
          <div className="gm-card-head">
            <div><h2>Ingresos por categoría</h2><p>Por {v.g === "dia" ? "día" : v.g === "semana" ? "semana" : "mes"} · descuentos repartidos por línea</p></div>
            <div className="gm-legend">{v.series.map((s, i) => <span key={s.id}><i className="box" style={{ background: seriesColor(i, s.id) }} />{s.name}</span>)}</div>
          </div>
          <StackChart data={v.stack} series={v.series} metric="revenue" />
        </section>
        <section className="gm-card">
          <div className="gm-card-head"><div><h2>Periodo contra periodo</h2><p>{p.compare ? rangoTexto(p.prev.from, p.prev.to) : "Disponible en Business"}</p></div></div>
          <table className="gm-table">
            <thead><tr><th>Indicador</th><th className="r">Actual</th>{p.compare && <><th className="r">Anterior</th><th className="r">Cambio</th></>}</tr></thead>
            <tbody>
              {rowsCmp.map((r) => (
                <tr key={r.label}>
                  <td>{r.label}</td>
                  <td className="num">{fmtMetric(r.m, r.a)}</td>
                  {p.compare && <><td className="num gm-dim">{fmtMetric(r.m, r.b)}</td><td className="r"><Delta value={delta(r.a, r.b)} /></td></>}
                </tr>
              ))}
            </tbody>
          </table>
          {p.compare && <p className="gm-small gm-mute" style={{ marginTop: 12 }}>Diferencia en ingresos: {pesos(v.a.revenue - v.b.revenue)}.</p>}
        </section>
      </div>

      <section className="gm-card">
        <div className="gm-card-head"><div><h2>¿Cuándo te compran?</h2><p>Pedidos pagados por día de la semana y hora local ({org.tz.replace("America/", "").replace("_", " ")})</p></div></div>
        <div className="gm-table-wrap">
          <div className="gm-heat" role="table" aria-label="Pedidos por día y hora" style={{ minWidth: 560 }}>
            <span />
            {Array.from({ length: 24 }, (_, h) => <span key={h}>{h % 3 === 0 ? h : ""}</span>)}
            {v.heat.grid.map((row, d) => (
              <div key={d} role="row" style={{ display: "contents" }}>
                <span role="rowheader">{v.heat.days[d]}</span>
                {row.map((n, h) => (
                  <b key={h} role="cell" title={`${v.heat.days[d]} ${h}:00 · ${n} pedidos`} style={{ background: n ? `rgba(34,211,238,${0.12 + 0.88 * (n / max)})` : undefined }} />
                ))}
              </div>
            ))}
          </div>
        </div>
        <div className="gm-heat-scale"><span>Menos</span>{[0.12, 0.34, 0.56, 0.78, 1].map((o) => <i key={o} style={{ background: `rgba(34,211,238,${o})` }} />)}<span>Más</span></div>
      </section>
    </>
  );
}
