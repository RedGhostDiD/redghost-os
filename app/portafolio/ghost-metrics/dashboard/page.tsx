"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { CategoryBars, CompareChart, Donut, Spark, seriesColor } from "../_lib/charts";
import { APP, entero, pesos, pesos2 } from "../_lib/data";
import { fechaCorta, localClock } from "../_lib/dates";
import { CatIcon, IcAlert, IcClock, IcDollar, IcEmpty, IcLock, IcPlus, IcProducts, IcReports, IcSales, IcTrend, IcUpload } from "../_lib/icons";
import { autoGran, byCategory, byProduct, compareSeries, delta, inRange, saleNet, series, summarize, type Metric } from "../_lib/metrics";
import { ImportDrawer, NewSaleDrawer, saleTitle } from "../_lib/sales-ui";
import { PageHead, useApp } from "../_lib/Shell";
import type { Sale } from "../_lib/types";
import { Delta, Empty, PeriodTabs, RangeNote, usePeriod } from "../_lib/ui";

/** "hace 5 min", "hace 3 h", or the date for anything older than a day. */
function hace(iso: string, day: string, tz: string) {
  const min = Math.round((Date.now() - Date.parse(iso)) / 60000);
  if (min < 1) return "hace un momento";
  if (min < 60) return `hace ${min} min`;
  if (min < 24 * 60) return `hace ${Math.floor(min / 60)} h`;
  const c = localClock(iso, tz);
  return `${fechaCorta(day)} · ${String(c.hour).padStart(2, "0")}:${String(c.minute).padStart(2, "0")}`;
}

const ACT: Record<Sale["status"], { tone: string; label: string }> = {
  pagada: { tone: "cyan", label: "Venta" },
  pendiente: { tone: "amber", label: "Pendiente de pago" },
  cancelada: { tone: "red", label: "Cancelada" },
  reembolsada: { tone: "red", label: "Reembolso" },
};

function greeting(tz: string) {
  const h = localClock(new Date().toISOString(), tz).hour;
  return h < 12 ? "Buenos días" : h < 19 ? "Buenas tardes" : "Buenas noches";
}

export default function Resumen() {
  const { user, org, plan, data, can } = useApp();
  const p = usePeriod(org.plan, data.today);
  const [drawer, setDrawer] = useState<"sale" | "import" | null>(null);

  const v = useMemo(() => {
    const cur = inRange(data.sales, p.range);
    const prev = inRange(data.sales, p.prev);
    const gran = autoGran(p.days);
    const daily = (m: Metric) => series(data.sales, p.range, gran, m).map((x) => x.value);
    return {
      cur, a: summarize(cur), b: summarize(prev), gran,
      chart: compareSeries(data.sales, p.range, gran, "revenue"),
      spark: { revenue: daily("revenue"), orders: daily("orders"), units: daily("units"), aov: daily("aov") },
      products: byProduct(cur).slice(0, 5),
      cats: byCategory(cur, data.catNames),
      // Colors follow the category (catalog order), never its rank.
      catColors: byCategory(cur, data.catNames).map((c) => {
        const i = data.categories.findIndex((x) => x.id === c.id);
        return { id: c.id, name: c.name, value: c.revenue, share: c.share, color: seriesColor(i < 0 ? 99 : i, i < 0 || i > 3 ? "otros" : c.id) };
      }),
      catsPrev: new Map(byCategory(prev, data.catNames).map((c) => [c.id, c.revenue])),
      recent: [...cur].sort((x, y) => y.soldAt.localeCompare(x.soldAt)).slice(0, 5),
    };
  }, [data, p.range, p.prev, p.days]);

  const first = user.name.split(" ")[0];
  const head = <PageHead title={`${greeting(org.tz)}, ${first}.`} sub={`Aquí tienes un resumen del rendimiento de ${org.name}.`} />;

  if (!data.sales.length) {
    return (
      <>
        {head}
        <div className="gm-card">
          <Empty icon={<IcEmpty />} title="Todavía no hay ventas en este negocio"
            action={can("sales.create") ? (
              <div className="gm-actions" style={{ justifyContent: "center" }}>
                <button className="gm-btn gm-btn-pri" onClick={() => setDrawer("import")}><IcUpload className="gm-lock" />Importar CSV</button>
                <button className="gm-btn" onClick={() => setDrawer("sale")}><IcPlus className="gm-lock" />Registrar una venta</button>
                <Link className="gm-btn gm-btn-ghost" href={`${APP}/productos`}>Agregar productos</Link>
              </div>
            ) : undefined}>
            Los indicadores se calculan con tus ventas reales. Importa tu hoja de cálculo o registra la primera venta y este panel se llena solo.
          </Empty>
        </div>
        {drawer === "sale" && <NewSaleDrawer onClose={() => setDrawer(null)} />}
        {drawer === "import" && <ImportDrawer onClose={() => setDrawer(null)} />}
      </>
    );
  }

  const { a, b } = v;
  const kpis: { label: string; value: string; d: number | null; m: Metric; hint: string; tone: string; color: string; Icon: typeof IcDollar }[] = [
    { label: "Ingresos totales", value: pesos(a.revenue), d: delta(a.revenue, b.revenue), m: "revenue", hint: "Ventas pagadas, con descuentos y sin IVA", tone: "green", color: "#39D353", Icon: IcDollar },
    { label: "Pedidos", value: entero(a.orders), d: delta(a.orders, b.orders), m: "orders", hint: "Ventas pagadas", tone: "cyan", color: "#22D3EE", Icon: IcSales },
    { label: "Unidades vendidas", value: entero(a.units), d: delta(a.units, b.units), m: "units", hint: "Piezas en ventas pagadas", tone: "purple", color: "#8B6CF0", Icon: IcProducts },
    { label: "Ticket promedio", value: pesos(a.aov), d: delta(a.aov, b.aov), m: "aov", hint: "Ingresos ÷ pedidos", tone: "amber", color: "#F5B544", Icon: IcTrend },
  ];
  const catOf = new Map(data.products.map((x) => [x.id, x.categoryId]));
  const lead = v.catColors[0];

  return (
    <>
      {head}
      <RangeNote plan={org.plan} today={data.today} />

      <section className="gm-cols gm-cols-4" aria-label="Indicadores principales">
        {kpis.map((k) => (
          <div key={k.label} className={`gm-card gm-kpi tone-${k.tone}`}>
            <span className="gm-kpi-ic" aria-hidden="true"><k.Icon /></span>
            <p className="gm-kpi-label"><span title={k.hint}>{k.label}</span></p>
            <p className="gm-kpi-val">{k.value}</p>
            <div className="gm-kpi-foot">
              {p.compare ? <><Delta value={k.d} /> <span>vs. periodo anterior</span></> : <span className="gm-inline-ic" title="La comparación de periodos está en el plan Business"><IcLock className="gm-lock" /> Comparación en Business</span>}
            </div>
            <Spark values={v.spark[k.m]} color={k.color} />
          </div>
        ))}
      </section>

      <section className="gm-card">
        <div className="gm-card-head gm-chart-head">
          <div className="gm-chart-title">
            <div><h2>Ingresos</h2><p>Por {v.gran === "dia" ? "día" : v.gran === "semana" ? "semana" : "mes"} · ventas pagadas sin IVA</p></div>
            <div className="gm-legend">
              <span><i className="dot" style={{ background: "#22D3EE" }} />Periodo actual</span>
              {p.compare && <span><i className="dash" style={{ borderColor: "#3E8E9E" }} />Periodo anterior</span>}
            </div>
          </div>
          <PeriodTabs plan={org.plan} today={data.today} />
        </div>
        <CompareChart data={v.chart} metric="revenue" compare={p.compare} curLabel="Actual" prevLabel="Anterior" />
      </section>

      <div className="gm-cols gm-cols-3">
        <section className="gm-card">
          <div className="gm-card-head"><div><h2>Top productos</h2><p>Por ingresos del periodo</p></div><Link className="gm-link gm-small" href={`${APP}/productos`}>Ver todos</Link></div>
          <ol className="gm-top-list">
            {v.products.map((x) => {
              const cid = catOf.get(x.id) ?? "";
              const ci = data.categories.findIndex((c) => c.id === cid);
              return (
                <li key={x.id}>
                  <span className="gm-thumb" style={{ "--c": seriesColor(ci < 0 ? 99 : ci, ci < 0 || ci > 3 ? "otros" : cid) } as React.CSSProperties} aria-hidden="true"><CatIcon id={cid} /></span>
                  <div>
                    <div className="gm-bars-row"><span>{x.name}</span><span>{pesos(x.revenue)}</span></div>
                    <div className="gm-bar"><i style={{ width: `${(x.revenue / (v.products[0]?.revenue || 1)) * 100}%` }} /></div>
                  </div>
                </li>
              );
            })}
          </ol>
        </section>

        <section className="gm-card">
          <div className="gm-card-head"><div><h2>Distribución de ventas</h2><p>Ingresos por categoría</p></div></div>
          <div className="gm-dist">
            <Donut data={v.catColors} total={lead ? `${Math.round(lead.share * 100)} %` : "—"} caption={lead?.name ?? ""} />
            <ul className="gm-legend-list">
              {v.catColors.map((c) => (
                <li key={c.id}>
                  <span><i className="gm-swatch" style={{ background: c.color }} />{c.name}</span>
                  <b>{Math.round(c.share * 100)} %</b>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section className="gm-card">
          <div className="gm-card-head"><div><h2>Actividad reciente</h2><p>Últimos movimientos del periodo</p></div><Link className="gm-link gm-small" href={`${APP}/ventas`}>Ver ventas</Link></div>
          <ul className="gm-activity">
            {v.recent.map((s) => {
              const t = ACT[s.status];
              return (
                <li key={s.id}>
                  <span className={`gm-act-ic ${t.tone}`} aria-hidden="true">{s.status === "pagada" ? <IcSales /> : s.status === "pendiente" ? <IcClock /> : <IcAlert />}</span>
                  <div>
                    <strong>{t.label} <span className="gm-mono">{s.folio}</span></strong>
                    <small>{pesos2(saleNet(s))} · {saleTitle(s)}</small>
                    <small className="gm-mute">{hace(s.soldAt, s.day, org.tz)}</small>
                  </div>
                </li>
              );
            })}
          </ul>
        </section>
      </div>

      <div className="gm-cols gm-cols-3-2">
        <section className="gm-card">
          <div className="gm-card-head"><div><h2>Rendimiento por categoría</h2><p>{p.compare ? "Ingresos del periodo; pasa el cursor para ver el cambio vs. el anterior" : "Ingresos del periodo"}</p></div></div>
          <CategoryBars data={v.catColors.map((c) => ({ ...c, d: p.compare ? delta(c.value, v.catsPrev.get(c.id) ?? 0) : null }))} />
        </section>
        <section className="gm-card gm-promo">
          <IcTrend className="gm-promo-ic" />
          <h2>Obtén reportes más detallados</h2>
          <p>Descarga reportes en PDF o CSV y analiza tu información a profundidad.</p>
          {can("reports.view")
            ? <Link className="gm-btn gm-btn-pri" href={`${APP}/reportes`}>Generar reporte <IcReports className="gm-lock" /></Link>
            : <span className="gm-small gm-mute">Tu rol no puede generar reportes.</span>}
          <IcReports className="gm-promo-art" />
        </section>
      </div>
      {plan.id === "starter" && (
        <p className="gm-small gm-mute">Plan Starter: indicadores básicos de los últimos 30 días. <Link className="gm-link" href={`${APP}/configuracion#plan`}>Simula otro plan</Link> para ver analíticas, comparación y exportación.</p>
      )}
    </>
  );
}
