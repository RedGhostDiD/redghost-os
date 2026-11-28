import type { Metadata } from "next";
import { PLAN_ORDER, PLANES } from "../../_lib/data";
import PriceCards from "../../_lib/PriceCards";

export const metadata: Metadata = {
  title: "Planes",
  description: "Planes Starter, Professional, Business y Enterprise. Precios mensuales en pesos mexicanos.",
};

const FILAS: { label: string; v: (string | boolean)[] }[] = [
  { label: "Negocios", v: ["1", "Hasta 3", "Hasta 10", "Ilimitados"] },
  { label: "Historial consultable", v: ["30 días", "12 meses", "Completo", "Completo"] },
  { label: "Panel general e indicadores", v: [true, true, true, true] },
  { label: "Importación CSV", v: [true, true, true, true] },
  { label: "Analíticas y tendencias", v: [false, true, true, true] },
  { label: "Exportación CSV", v: [false, true, true, true] },
  { label: "Exportación PDF", v: [false, false, true, true] },
  { label: "Comparación de periodos", v: [false, false, true, true] },
  { label: "Reportes personalizados", v: [false, false, true, true] },
  { label: "Usuarios y roles", v: [false, false, true, true] },
  { label: "Integraciones a la medida", v: [false, false, false, true] },
  { label: "Soporte prioritario", v: [false, false, false, true] },
];

const FAQ = [
  ["¿Qué pasa con mis datos si bajo de plan?", "Nada se borra. El límite de historial solo cambia cuántos días puedes consultar; si vuelves a subir de plan, todo sigue ahí."],
  ["¿Los precios incluyen IVA?", "No. Los precios son mensuales en pesos mexicanos, más IVA. En el panel, los ingresos de tu negocio también se muestran sin IVA."],
  ["¿Necesito tarjeta para probar?", "No. Puedes explorar la demo con un negocio de ejemplo o crear el tuyo sin pagar."],
  ["¿Puedo usar mis hojas de cálculo?", "Sí. Exporta tu hoja como CSV con una fila por producto vendido y súbela. Te decimos exactamente qué fila tiene un error."],
];

export default function Precios() {
  return (
    <>
      <section className="gm-sec">
        <div className="gm-wrap">
          <div className="gm-sec-head">
            <p className="gm-eyebrow">Planes</p>
            <h1 className="gm-h1" style={{ fontSize: "clamp(34px, 5vw, 56px)" }}>Paga por lo que usas.</h1>
            <p className="gm-lead">Precios mensuales en MXN, más IVA. Cambia de plan cuando quieras. <span className="gm-mute">(Precios ficticios de la demo.)</span></p>
          </div>
          <PriceCards headingLevel={2} />
        </div>
      </section>
      <section className="gm-sec">
        <div className="gm-wrap">
          <div className="gm-sec-head"><h2 className="gm-h2">Comparación de planes</h2></div>
          <div className="gm-table-wrap" style={{ margin: 0, padding: 0 }}>
            <table className="gm-table-compare" style={{ minWidth: 640 }}>
              <thead><tr><th scope="col"><span className="sr-only">Función</span></th>{PLAN_ORDER.map((id) => <th key={id} scope="col">{PLANES[id].name}</th>)}</tr></thead>
              <tbody>
                {FILAS.map((f) => (
                  <tr key={f.label}>
                    <th scope="row" style={{ fontWeight: 400 }}>{f.label}</th>
                    {f.v.map((x, i) => (
                      <td key={i}>{typeof x === "string" ? x : x ? <span className="gm-yes">✓<span className="sr-only"> Incluido</span></span> : <span className="gm-no">—<span className="sr-only"> No incluido</span></span>}</td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>
      <section className="gm-sec">
        <div className="gm-wrap">
          <div className="gm-sec-head"><h2 className="gm-h2">Preguntas frecuentes</h2></div>
          <div className="gm-faq">
            {FAQ.map(([q, a]) => <details key={q}><summary>{q}</summary><p>{a}</p></details>)}
          </div>
        </div>
      </section>
    </>
  );
}
