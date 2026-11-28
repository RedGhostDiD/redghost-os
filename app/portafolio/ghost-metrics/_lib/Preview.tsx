"use client";

// Live dashboard previews for the landing page: computed from the same seeded
// records the demo uses, never from typed-in numbers.
import { useMemo } from "react";
import { CompareChart } from "./charts";
import { entero, pesos } from "./data";
import { addDays, todayIn } from "./dates";
import { byProduct, compareSeries, delta, inRange, previousRange, summarize } from "./metrics";
import { seedSales } from "./seed";
import { IcAnalytics } from "./icons";
import { Delta, useMounted } from "./ui";

interface V {
  kpis: { label: string; value: string; d: number | null }[];
  chart: ReturnType<typeof compareSeries>;
  top: { name: string; revenue: number; share: number } | null;
}

function usePreview(): V | null {
  const mounted = useMounted();
  return useMemo<V | null>(() => {
    if (!mounted) return null;
    const today = todayIn("America/Mazatlan");
    // Last 30 complete days, so the line never ends on a half-finished today.
    const r = { from: addDays(today, -30), to: addDays(today, -1) };
    const sales = seedSales("org-tostado");
    const cur = inRange(sales, r);
    const a = summarize(cur);
    const b = summarize(inRange(sales, previousRange(r)));
    const top = byProduct(cur)[0];
    return {
      kpis: [
        { label: "Ingresos totales", value: pesos(a.revenue), d: delta(a.revenue, b.revenue) },
        { label: "Pedidos", value: entero(a.orders), d: delta(a.orders, b.orders) },
        { label: "Unidades vendidas", value: entero(a.units), d: delta(a.units, b.units) },
        { label: "Ticket promedio", value: pesos(a.aov), d: delta(a.aov, b.aov) },
      ],
      chart: compareSeries(sales, r, "dia", "revenue"),
      top: top ? { name: top.name, revenue: top.revenue, share: top.share } : null,
    };
  }, [mounted]);
}

function Legend() {
  return (
    <div className="gm-legend">
      <span><i style={{ borderColor: "#22D3EE" }} />Actual</span>
      <span><i className="dash" style={{ borderColor: "#3E8E9E" }} />Anterior</span>
    </div>
  );
}

/** Hero visual: one tilted revenue card with a glow and an icon tile. */
export function HeroPreview() {
  const v = usePreview();
  const rev = v?.kpis[0];
  return (
    <div className="gm-hero-vis" aria-label="Vista previa del panel con datos de la demo">
      <div className="gm-hero-glow" aria-hidden="true" />
      <div className="gm-card gm-hero-main">
        <div className="gm-card-head">
          <div><h3>Ingresos totales</h3><p>Últimos 30 días · Tostado Nayar</p></div>
          <span className="gm-hero-tile" aria-hidden="true"><IcAnalytics /></span>
        </div>
        {rev ? (
          <p className="gm-hero-big"><span className="gm-kpi-val">{rev.value}</span><Delta value={rev.d} /></p>
        ) : <div className="gm-skel" style={{ height: 34, width: 200 }} />}
        {v ? <CompareChart data={v.chart} metric="revenue" compare curLabel="Actual" prevLabel="Anterior" /> : <div className="gm-skel" style={{ height: 240 }} />}
        <Legend />
      </div>
    </div>
  );
}

/** Wide preview: four KPIs and the comparison chart. */
export default function Preview() {
  const v = usePreview();
  return (
    <div className="gm-preview" aria-label="Vista previa del panel con datos de la demo">
      <div className="gm-preview-kpis">
        {(v?.kpis ?? [0, 1, 2, 3].map(() => null)).map((k, i) => (
          <div key={i} className="gm-card gm-kpi">
            {k ? (
              <>
                <p className="gm-kpi-label"><span>{k.label}</span></p>
                <p className="gm-kpi-val">{k.value}</p>
                <div className="gm-kpi-foot"><Delta value={k.d} /> <span>vs. 30 días previos</span></div>
              </>
            ) : <div className="gm-skel" style={{ height: 74 }} />}
          </div>
        ))}
      </div>
      <div className="gm-card">
        <div className="gm-card-head">
          <div><h3>Ingresos · últimos 30 días</h3><p>Tostado Nayar (negocio de demostración)</p></div>
          <Legend />
        </div>
        {v ? <CompareChart data={v.chart} metric="revenue" compare curLabel="Actual" prevLabel="Anterior" /> : <div className="gm-skel" style={{ height: 300 }} />}
      </div>
    </div>
  );
}
