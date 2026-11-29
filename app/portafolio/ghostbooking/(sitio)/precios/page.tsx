import type { Metadata } from "next";
import { PLAN_LIST, entero } from "../../_lib/data";
import { Faq, PlanCards } from "../../_lib/Planes";
import { IcCheck } from "../../_lib/ui";

export const metadata: Metadata = {
  title: "Planes y precios",
  description: "Starter $149, Professional $349 y Business $699 MXN al mes. Sin comisión por reservación y 14 días de prueba.",
};

const si = <IcCheck />;
const FILAS: [string, (p: (typeof PLAN_LIST)[number]) => React.ReactNode][] = [
  ["Empleados o recursos", (p) => (p.empleados === null ? "A la medida" : entero(p.empleados))],
  ["Reservaciones al mes", (p) => (p.reservasMes === null ? "Ilimitadas" : entero(p.reservasMes))],
  ["Sucursales", (p) => (p.sucursales === null ? "A la medida" : entero(p.sucursales))],
  ["Página pública de reservas", () => si],
  ["Recordatorios por correo", () => si],
  ["Recepción y llegadas", (p) => (p.id === "starter" ? "—" : si)],
  ["Roles y permisos", (p) => (p.id === "starter" ? "—" : si)],
  ["Modo por capacidad (mesas)", (p) => (p.id === "business" || p.id === "enterprise" ? si : "—")],
  ["Bitácora de cambios", (p) => (p.id === "business" || p.id === "enterprise" ? si : "—")],
  ["Dominio propio e integraciones", (p) => (p.id === "enterprise" ? si : "—")],
];

export default function Precios() {
  return (
    <>
      <section className="gb-hero">
        <div className="gb-wrap">
          <p className="gb-eyebrow">Planes</p>
          <h1 className="gb-h1">Paga por tu equipo,<br />no por cada cita</h1>
          <p className="gb-lead">Precios en pesos mexicanos, IVA incluido. Todos los planes empiezan con 14 días de prueba sin tarjeta.</p>
        </div>
      </section>
      <section className="gb-sec">
        <div className="gb-wrap"><PlanCards /></div>
      </section>
      <section className="gb-sec">
        <div className="gb-wrap">
          <div className="gb-sec-head"><h2 className="gb-h2">Compara los planes</h2></div>
          <div className="gb-scroll-x">
            <table className="gb-compare">
              <thead><tr><th scope="col">Incluye</th>{PLAN_LIST.map((p) => <th key={p.id} scope="col">{p.nombre}</th>)}</tr></thead>
              <tbody>{FILAS.map(([n, f]) => <tr key={n}><th scope="row">{n}</th>{PLAN_LIST.map((p) => <td key={p.id}>{f(p)}</td>)}</tr>)}</tbody>
            </table>
          </div>
        </div>
      </section>
      <section className="gb-sec">
        <div className="gb-wrap">
          <div className="gb-sec-head is-center"><h2 className="gb-h2">Preguntas frecuentes</h2></div>
          <Faq />
        </div>
      </section>
    </>
  );
}
