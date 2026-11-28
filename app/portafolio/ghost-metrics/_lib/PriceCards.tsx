import Link from "next/link";
import { BASE, PLAN_ORDER, PLANES } from "./data";

/** The four plans. Professional carries the recommended badge and cyan border. */
export default function PriceCards({ headingLevel = 3 }: { headingLevel?: 2 | 3 }) {
  const H = `h${headingLevel}` as "h2" | "h3";
  return (
    <div className="gm-prices">
      {PLAN_ORDER.map((id) => {
        const p = PLANES[id];
        const pop = id === "professional";
        return (
          <article key={id} className={`gm-price ${pop ? "is-pop" : ""}`}>
            {pop && <span className="gm-price-tag">Recomendado</span>}
            <H className="gm-h3">{p.name}</H>
            <p className="gm-price-amt">{p.price ? <>${p.price}<small> MXN /mes</small></> : <>Personalizado</>}</p>
            <ul className="gm-check">{p.features.map((f) => <li key={f}>{f}</li>)}</ul>
            {id === "enterprise"
              ? <Link href={`${BASE}/contacto`} className="gm-btn gm-btn-out" aria-label="Contactar para el plan Enterprise">Contactar</Link>
              : <Link href={`${BASE}/registro?plan=${id}`} className={`gm-btn ${pop ? "gm-btn-pri" : "gm-btn-out"}`} aria-label={`Comenzar con el plan ${p.name}`}>Comenzar</Link>}
          </article>
        );
      })}
    </div>
  );
}
