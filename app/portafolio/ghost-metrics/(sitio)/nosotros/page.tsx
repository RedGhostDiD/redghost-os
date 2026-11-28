import type { Metadata } from "next";
import Link from "next/link";
import { BASE } from "../../_lib/data";

export const metadata: Metadata = {
  title: "Nosotros",
  description: "GhostMetrics nació en Tepic, Nayarit, para que los pequeños negocios entiendan sus números sin ser analistas.",
};

const PRINCIPIOS = [
  ["Precisión antes que adornos", "Una gráfica bonita con un número equivocado es peor que no tener gráfica. Cada cifra sale de un registro y de una regla escrita."],
  ["Claro para quien no es analista", "Si para entender un indicador necesitas un curso, el indicador está mal diseñado."],
  ["Tus datos, solo tuyos", "Cada negocio está separado del resto desde la base de datos, no solo en la pantalla."],
  ["Lo importante primero", "Lo que revisas todos los días está arriba. Lo que revisas una vez al mes, a un clic."],
];

export default function Nosotros() {
  return (
    <>
      <section className="gm-sec">
        <div className="gm-wrap gm-split" style={{ alignItems: "start" }}>
          <div>
            <p className="gm-eyebrow">Nosotros</p>
            <h1 className="gm-h1" style={{ fontSize: "clamp(34px, 5vw, 56px)" }}>Hecho para el negocio que lleva sus ventas en Excel.</h1>
          </div>
          <div style={{ display: "grid", gap: 16 }}>
            <p className="gm-lead" style={{ marginTop: 0 }}>
              GhostMetrics nació en Tepic, Nayarit, viendo a dueños de tiendas en línea, cafeterías y talleres llevar sus ventas en tres hojas de
              cálculo distintas, sin saber qué producto les dejaba más o si este mes iban mejor que el anterior.
            </p>
            <p className="gm-dim">
              No queríamos otro panel de administración genérico ni un software empresarial que necesita capacitación. Queríamos una herramienta que
              cualquier dueño de negocio pueda abrir y entender en pocos segundos.
            </p>
          </div>
        </div>
      </section>
      <section className="gm-sec">
        <div className="gm-wrap">
          <div className="gm-sec-head"><p className="gm-eyebrow">Principios</p><h2 className="gm-h2">Cómo construimos GhostMetrics</h2></div>
          <div className="gm-grid-2">
            {PRINCIPIOS.map(([t, d]) => <article key={t} className="gm-feature"><h3 className="gm-h3">{t}</h3><p>{d}</p></article>)}
          </div>
        </div>
      </section>
      <section className="gm-sec">
        <div className="gm-wrap gm-cta">
          <h2 className="gm-h2">Tus datos. Tus decisiones.</h2>
          <Link href={`${BASE}/login`} className="gm-btn gm-btn-pri gm-btn-lg">Probar la demo</Link>
        </div>
      </section>
    </>
  );
}
