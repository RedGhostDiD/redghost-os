import Link from "next/link";
import { BASE, PLAN_LIST, pesos } from "./data";
import { IcCheck } from "./ui";

export function PlanCards() {
  return (
    <div className="gb-plans">
      {PLAN_LIST.map((p) => (
        <article key={p.id} className={`gb-plan ${p.destacado ? "is-top" : ""}`}>
          <div className="gb-plan-name">{p.nombre}{p.destacado && <span className="gb-badge is-cyan">El más elegido</span>}</div>
          <div className="gb-plan-price">{p.precio === null ? "A la medida" : <>{pesos(p.precio)}<small> MXN / mes</small></>}</div>
          <p>{p.para}</p>
          <ul>{p.incluye.map((x) => <li key={x}><IcCheck />{x}</li>)}</ul>
          {p.precio === null
            ? <Link href={`${BASE}/contacto`} className="gb-btn gb-btn-out">Hablar con ventas</Link>
            : <Link href={`${BASE}/registro`} className={`gb-btn ${p.destacado ? "gb-btn-pri" : "gb-btn-out"}`}>Probar 14 días gratis</Link>}
        </article>
      ))}
    </div>
  );
}

export const FAQ = [
  { q: "¿Mis clientes necesitan descargar una app?", a: "No. Reservan desde una página con el nombre de tu negocio, en el celular o la computadora, sin crear cuenta. Solo dejan su nombre y teléfono." },
  { q: "¿Qué pasa si dos personas eligen la misma hora al mismo tiempo?", a: "Solo una se queda con el horario. La base de datos rechaza la segunda reservación aunque llegue en el mismo segundo, y a esa persona le pedimos que elija otra hora." },
  { q: "¿Sirve para restaurantes, no solo para citas?", a: "Sí. En modo por capacidad reservas mesas: el sistema asigna la mesa más chica donde cabe el grupo y no aparta una mesa de 8 para dos personas." },
  { q: "¿Puedo confirmar a mano cada reservación?", a: "Tú eliges: confirmación automática o manual. Con la manual, la reservación queda pendiente hasta que recepción la acepta, y si nadie la confirma antes de la hora, vence sola." },
  { q: "¿Mis empleados ven todo?", a: "Cada quien ve lo que su rol permite. Un barbero o un doctor ve solo sus propias citas, recepción ve la agenda y los clientes, y solo el dueño cambia el plan." },
  { q: "¿Cómo cobran?", a: "Mensualidad fija en pesos, sin comisión por reservación. Puedes cambiar de plan o cancelar cuando quieras." },
];

export function Faq() {
  return (
    <div className="gb-faq">
      {FAQ.map((f) => (
        <details key={f.q}>
          <summary>{f.q}</summary>
          <p>{f.a}</p>
        </details>
      ))}
    </div>
  );
}
