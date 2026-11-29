import type { Metadata } from "next";
import Link from "next/link";
import { BASE, pub } from "../../_lib/data";
import { IcArrowR, IcCheck } from "../../_lib/ui";

export const metadata: Metadata = {
  title: "Características",
  description: "Disponibilidad real, agenda por empleado o por mesa, recepción, clientes, roles y avisos. Así funciona GhostBooking por dentro.",
};

const Tick = ({ children }: { children: React.ReactNode }) => <li><IcCheck />{children}</li>;

export default function Caracteristicas() {
  return (
    <>
      <section className="gb-hero">
        <div className="gb-wrap">
          <p className="gb-eyebrow">Características</p>
          <h1 className="gb-h1">Hecho para el día real<br />de un negocio con agenda</h1>
          <p className="gb-lead">Clientes que llegan tarde, empleados que comen a distintas horas, grupos de seis que piden terraza. GhostBooking lo resuelve sin que tengas que pensar en ello.</p>
        </div>
      </section>

      <section className="gb-sec">
        <div className="gb-wrap">
          <div className="gb-split">
            <div>
              <p className="gb-eyebrow">Disponibilidad</p>
              <h2 className="gb-h2">Solo se ofrecen horarios donde el servicio cabe completo</h2>
              <ul className="gb-ticks">
                <Tick>Un corte de 45 min a las 19:30 no se ofrece si cierras a las 20:00.</Tick>
                <Tick>Respeta el horario de cada empleado, su hora de comida y sus días libres.</Tick>
                <Tick>Tiempo de limpieza entre citas, configurable por servicio.</Tick>
                <Tick>Anticipación mínima y hasta cuántos días adelante se puede reservar.</Tick>
                <Tick>Horarios que cruzan la medianoche y cambio de horario en las zonas que lo tienen.</Tick>
              </ul>
            </div>
            <div className="gb-mock" aria-hidden="true">
              <div className="gb-mock-lanes">
                <span /><b>Marco</b><b>Andrés</b><b>Kevin</b>
                <span>12:00</span><i className="is-b">Fade · Luis H.</i><i>libre</i><i className="is-x">aún no entra</i>
                <span>13:00</span><i>libre</i><i className="is-g">Corte + barba</i><i className="is-b">Barba · Iván</i>
                <span>14:00</span><i className="is-x">comida</i><i className="is-g">Clásico</i><i>libre</i>
                <span>15:00</span><i className="is-b">Experiencia</i><i className="is-x">comida</i><i className="is-b">Ceja</i>
              </div>
            </div>
          </div>

          <div className="gb-split is-rev">
            <div>
              <p className="gb-eyebrow">Sin empalmes</p>
              <h2 className="gb-h2">Dos personas, la misma hora: solo una gana</h2>
              <p className="gb-lead">No basta con esconder el horario en la pantalla. La regla vive en la base de datos: aunque dos reservaciones lleguen en el mismo segundo, la segunda se rechaza y al cliente le pedimos elegir otra hora.</p>
              <ul className="gb-ticks">
                <Tick>Aplica igual a reservaciones de la página, del teléfono o de recepción.</Tick>
                <Tick>Si eligió «el que esté libre», se intenta con el siguiente empleado antes de rechazar.</Tick>
              </ul>
            </div>
            <div className="gb-mock" aria-hidden="true">
              <div className="gb-mock-row"><span className="gb-mock-time">11:15:02</span><b>Cliente A reserva Fade con Kevin</b><span className="gb-badge is-green"><i />Confirmada</span></div>
              <div className="gb-mock-row"><span className="gb-mock-time">11:15:02</span><b>Cliente B intenta la misma hora</b><span className="gb-badge is-red"><i />Rechazada</span></div>
              <div className="gb-mock-row"><span className="gb-mock-time">11:15:09</span><b>Cliente B elige 11:30</b><span className="gb-badge is-green"><i />Confirmada</span></div>
            </div>
          </div>

          <div className="gb-split">
            <div>
              <p className="gb-eyebrow">Restaurantes y salas</p>
              <h2 className="gb-h2">Modo por capacidad</h2>
              <p className="gb-lead">En lugar de empleados, mesas. El cliente dice cuántos son y en qué zona; el sistema asigna la mesa más chica donde caben y guarda las grandes para los grupos grandes.</p>
              <ul className="gb-ticks">
                <Tick>Mesas por zona: salón, terraza, privado.</Tick>
                <Tick>Confirmación manual opcional: recepción acepta o rechaza cada solicitud.</Tick>
                <Tick>Las solicitudes que nadie confirma vencen solas a la hora de la reservación.</Tick>
              </ul>
              <Link href={pub("mariscos-el-ancla")} className="gb-btn gb-btn-out" style={{ marginTop: 24 }}>Reservar en Mariscos El Ancla <IcArrowR /></Link>
            </div>
            <div className="gb-mock" aria-hidden="true">
              <div className="gb-mock-row"><b>Grupo de 3 · Terraza · 14:00</b><span className="gb-tag">Mesa T2 · 4 lugares</span></div>
              <div className="gb-mock-row"><b>Grupo de 6 · Salón · 14:00</b><span className="gb-tag">Mesa S6 · 6 lugares</span></div>
              <div className="gb-mock-row"><b>Pareja · Terraza · 14:30</b><span className="gb-tag">Mesa T1 · 2 lugares</span></div>
              <div className="gb-mock-row"><b>Grupo de 2 · Salón · 15:00</b><span className="gb-badge is-gray">La mesa de 8 no se usa</span></div>
            </div>
          </div>

          <div className="gb-split is-rev">
            <div>
              <p className="gb-eyebrow">Equipo</p>
              <h2 className="gb-h2">Cada quien ve lo que le toca</h2>
              <ul className="gb-ticks">
                <Tick><b>Dueño:</b>&nbsp;todo, incluido el plan.</Tick>
                <Tick><b>Administrador y gerente:</b>&nbsp;agenda, equipo, servicios y reportes.</Tick>
                <Tick><b>Recepción:</b>&nbsp;agenda, llegadas y clientes.</Tick>
                <Tick><b>Empleado:</b>&nbsp;solo sus propias citas.</Tick>
                <Tick><b>Consulta:</b>&nbsp;ve la agenda y los reportes, sin cambiar nada.</Tick>
              </ul>
            </div>
            <div className="gb-mock" aria-hidden="true">
              <div className="gb-mock-row"><b>Un mismo usuario, dos negocios</b><span className="gb-tag">Recepción · Gerente</span></div>
              <div className="gb-mock-row"><b>Los datos de un negocio no se ven desde otro</b><span className="gb-badge is-green"><i />Aislados</span></div>
              <div className="gb-mock-row"><b>Kevin abre la agenda</b><span className="gb-badge is-cyan"><i />Solo sus citas</span></div>
            </div>
          </div>
        </div>
      </section>

      <section className="gb-sec">
        <div className="gb-wrap">
          <div className="gb-cta">
            <div>
              <h2 className="gb-h2">Míralo funcionando</h2>
              <p>Entra con un usuario de prueba: dueño, recepción o empleado. Cada uno ve el panel distinto.</p>
            </div>
            <Link href={`${BASE}/entrar`} className="gb-btn gb-btn-pri gb-btn-lg">Entrar al panel <IcArrowR /></Link>
          </div>
        </div>
      </section>
    </>
  );
}
