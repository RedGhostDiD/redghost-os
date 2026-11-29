import Link from "next/link";
import { BASE, pub } from "../_lib/data";
import { Faq, PlanCards } from "../_lib/Planes";
import { IcAlert, IcArrowR, IcBell, IcCalendar, IcCheck, IcClock, IcDoor, IcLock, IcShield, IcTable, IcUsers } from "../_lib/ui";

const DIAS = [
  { d: "Mar", n: 1 }, { d: "Mié", n: 2 }, { d: "Jue", n: 3, on: true }, { d: "Vie", n: 4 }, { d: "Sáb", n: 5 }, { d: "Dom", n: 6 }, { d: "Lun", n: 7, off: true },
];
const SLOTS: [string, "" | "is-taken" | "is-pick"][] = [
  ["10:00", "is-taken"], ["10:15", ""], ["10:30", "is-taken"], ["10:45", "is-taken"],
  ["11:00", ""], ["11:15", "is-pick"], ["11:30", ""], ["11:45", "is-taken"],
];

function Preview() {
  return (
    <div className="gb-pv" aria-label="Vista previa de una reservación en GhostBooking" role="img">
      <div className="gb-pv-top">
        <strong>Black Crown Barber Club</strong>
        <span className="gb-tag">Fade · 45 min · $180</span>
      </div>
      <div className="gb-pv-body">
        <div className="gb-pv-days">
          {DIAS.map((x) => <span key={x.n} className={`gb-pv-day ${x.on ? "is-on" : ""} ${x.off ? "is-off" : ""}`}>{x.d}<b>{x.n}</b></span>)}
        </div>
        <div className="gb-pv-slots">
          {SLOTS.map(([t, c]) => <span key={t} className={`gb-pv-slot ${c}`}>{t}</span>)}
        </div>
        <div className="gb-pv-ok">
          <IcCheck />
          <span><b>Reservación confirmada · GB-2612-3201</b>Jueves 3 de diciembre, 11:15 con Kevin Solís</span>
        </div>
        <div className="gb-pv-race">
          <IcAlert />
          <span>Otra persona intentó las 11:15 en el mismo segundo: el sistema le pidió elegir otra hora.</span>
        </div>
      </div>
    </div>
  );
}

const NEGOCIOS = [
  { slug: "black-crown", nombre: "Black Crown Barber Club", tag: "Barbería · por barbero", img: "/portafolio/black-crown/hero.webp", texto: "El cliente elige servicio, barbero o «el que esté libre», y solo ve horarios donde de verdad cabe su corte." },
  { slug: "mariscos-el-ancla", nombre: "Mariscos El Ancla", tag: "Restaurante · por mesas", img: "/portafolio/mariscos-el-ancla/terraza-luces.webp", texto: "Reserva por número de personas y zona. El sistema asigna la mesa más chica donde cabe el grupo." },
  { slug: "dental-rios", nombre: "Consultorio Dental Ríos", tag: "Consultorio · por especialista", img: "", texto: "Cada especialista con su horario y su hora de comida. Los tratamientos solo se ofrecen con quien los hace." },
];

function Diente() {
  return (
    <svg viewBox="0 0 64 64" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinejoin="round" aria-hidden="true">
      <path d="M20 8c-7 0-12 5-12 13 0 8 4 12 5 20 1 9 3 16 7 16s5-9 7-15c1-3 4-3 5 0 2 6 3 15 7 15s6-7 7-16c1-8 5-12 5-20 0-8-5-13-12-13-5 0-7 3-12 3S25 8 20 8z" />
    </svg>
  );
}

export default function Inicio() {
  return (
    <>
      <section className="gb-hero">
        <div className="gb-wrap gb-hero-in">
          <div>
            <p className="gb-eyebrow">Reservaciones en línea · Hecho en Tepic</p>
            <h1 className="gb-h1">Tu tiempo, <span className="gb-hl">bajo control.</span></h1>
            <p className="gb-lead">
              Tus clientes reservan solos, a cualquier hora, y solo ven horarios que de verdad están libres. Tú ves la agenda del día, quién ya llegó y cuánto vas a facturar.
            </p>
            <div className="gb-actions">
              <Link href={`${BASE}/registro`} className="gb-btn gb-btn-pri gb-btn-lg">Prueba 14 días gratis <IcArrowR /></Link>
              <Link href={pub("black-crown")} className="gb-btn gb-btn-out gb-btn-lg">Reservar en un negocio de prueba</Link>
            </div>
            <p className="gb-hero-note">
              <span><IcCheck /> Sin tarjeta</span>
              <span><IcCheck /> Sin comisión por reservación</span>
              <span><IcCheck /> Desde $149 al mes</span>
            </p>
          </div>
          <Preview />
        </div>
      </section>

      <section className="gb-sec">
        <div className="gb-wrap">
          <div className="gb-stats">
            <div className="gb-stat"><b className="gb-green">0</b><span>horarios duplicados: la base de datos no los permite</span></div>
            <div className="gb-stat"><b>24/7</b><span>tu página de reservas no cierra, aunque tú sí</span></div>
            <div className="gb-stat"><b className="gb-cyan">3</b><span>modos: por empleado, por mesa o por sala</span></div>
            <div className="gb-stat"><b className="gb-orange">7</b><span>roles con permisos distintos para tu equipo</span></div>
          </div>
        </div>
      </section>

      <section className="gb-sec">
        <div className="gb-wrap">
          <div className="gb-sec-head">
            <p className="gb-eyebrow">El problema</p>
            <h2 className="gb-h2">La libreta y el WhatsApp ya no te alcanzan</h2>
            <p className="gb-lead">Cada cita que se agenda a mano es una oportunidad de equivocarse. GhostBooking quita esos errores desde la raíz.</p>
          </div>
          <div className="gb-grid-3">
            <article className="gb-card"><div className="gb-card-ic is-red"><IcAlert /></div><h3 className="gb-h3">Dos clientes a la misma hora</h3><p>Cada horario lo toma una sola persona. Si dos lo intentan a la vez, la segunda elige otro.</p></article>
            <article className="gb-card"><div className="gb-card-ic is-orange"><IcClock /></div><h3 className="gb-h3">Contestar mensajes todo el día</h3><p>El cliente ve tus horarios libres y reserva solo. Tú atiendes al que está en el sillón.</p></article>
            <article className="gb-card"><div className="gb-card-ic"><IcDoor /></div><h3 className="gb-h3">Gente que no llega</h3><p>Recordatorios por correo y la regla de cancelación a la vista. Marcas «no llegó» y queda en su historial.</p></article>
          </div>
        </div>
      </section>

      <section className="gb-sec">
        <div className="gb-wrap">
          <div className="gb-sec-head">
            <p className="gb-eyebrow">Cómo funciona</p>
            <h2 className="gb-h2">De la página a la silla en cuatro pasos</h2>
          </div>
          <ol className="gb-steps">
            <li className="gb-step"><h3 className="gb-h3">Configuras tu negocio</h3><p>Servicios, duración, precios, horarios de cada empleado y sus descansos.</p></li>
            <li className="gb-step"><h3 className="gb-h3">Compartes tu liga</h3><p>En Instagram, Google Maps o WhatsApp. Tu página lleva tus colores y tu foto.</p></li>
            <li className="gb-step"><h3 className="gb-h3">El cliente reserva</h3><p>Elige servicio, persona, día y hora. Recibe su folio al instante.</p></li>
            <li className="gb-step"><h3 className="gb-h3">Recepción lo recibe</h3><p>Marca quién llegó, quién no y quién entra sin cita, todo en la misma agenda.</p></li>
          </ol>
        </div>
      </section>

      <section className="gb-sec" id="negocios">
        <div className="gb-wrap">
          <div className="gb-sec-head">
            <p className="gb-eyebrow">Pruébalo como cliente</p>
            <h2 className="gb-h2">Tres negocios de prueba, tres formas de reservar</h2>
            <p className="gb-lead">Son negocios ficticios con agenda simulada. Reserva en cualquiera y después entra al panel para ver tu reservación del otro lado.</p>
          </div>
          <div className="gb-grid-3">
            {NEGOCIOS.map((n) => (
              <Link key={n.slug} href={pub(n.slug)} className="gb-sector">
                <div className={`gb-sector-img ${n.img ? "" : "gb-dental-art"}`} style={n.img ? { backgroundImage: `url(${n.img})` } : undefined}>
                  {!n.img && <Diente />}
                  <span className="gb-tag">{n.tag}</span>
                </div>
                <div className="gb-sector-body">
                  <h3 className="gb-h3">{n.nombre}</h3>
                  <p>{n.texto}</p>
                  <span className="gb-sector-cta">Reservar aquí <IcArrowR /></span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="gb-sec">
        <div className="gb-wrap">
          <div className="gb-sec-head">
            <p className="gb-eyebrow">Todo en un panel</p>
            <h2 className="gb-h2">Lo que tu negocio necesita, sin lo que estorba</h2>
          </div>
          <div className="gb-grid-3">
            <article className="gb-card"><div className="gb-card-ic"><IcCalendar /></div><h3 className="gb-h3">Agenda por día y semana</h3><p>Una columna por empleado o mesa. Cada estado con su color, de pendiente a terminada.</p></article>
            <article className="gb-card"><div className="gb-card-ic is-green"><IcDoor /></div><h3 className="gb-h3">Recepción</h3><p>Lista de llegadas del día, clientes sin cita y «¿quién está libre ahora?» en un clic.</p></article>
            <article className="gb-card"><div className="gb-card-ic is-orange"><IcUsers /></div><h3 className="gb-h3">Clientes</h3><p>Historial de visitas, notas, inasistencias y aviso de registros duplicados.</p></article>
            <article className="gb-card"><div className="gb-card-ic"><IcTable /></div><h3 className="gb-h3">Mesas y capacidad</h3><p>Para restaurantes y salas: reserva por número de personas y zona.</p></article>
            <article className="gb-card"><div className="gb-card-ic is-green"><IcLock /></div><h3 className="gb-h3">Roles y permisos</h3><p>Dueño, gerente, recepción, empleado o solo consulta. Cada quien ve lo suyo.</p></article>
            <article className="gb-card"><div className="gb-card-ic is-orange"><IcBell /></div><h3 className="gb-h3">Avisos</h3><p>Confirmación y recordatorio por correo, con reintentos si el envío falla.</p></article>
          </div>
          <div className="gb-actions" style={{ marginTop: 32 }}>
            <Link href={`${BASE}/caracteristicas`} className="gb-btn gb-btn-out">Ver todas las características <IcArrowR /></Link>
          </div>
        </div>
      </section>

      <section className="gb-sec">
        <div className="gb-wrap">
          <div className="gb-sec-head is-center">
            <p className="gb-eyebrow">Planes</p>
            <h2 className="gb-h2">Un precio fijo al mes, en pesos</h2>
            <p className="gb-lead">Sin comisión por reservación. Cambia de plan cuando tu negocio crezca.</p>
          </div>
          <PlanCards />
        </div>
      </section>

      <section className="gb-sec">
        <div className="gb-wrap">
          <div className="gb-sec-head is-center">
            <p className="gb-eyebrow">Preguntas frecuentes</p>
            <h2 className="gb-h2">Lo que más nos preguntan</h2>
          </div>
          <Faq />
        </div>
      </section>

      <section className="gb-sec">
        <div className="gb-wrap">
          <div className="gb-cta">
            <div>
              <h2 className="gb-h2">Deja de agendar a mano</h2>
              <p>Crea tu negocio en un minuto o entra al panel con un usuario de prueba para ver cómo se ve tu día.</p>
            </div>
            <div className="gb-actions">
              <Link href={`${BASE}/registro`} className="gb-btn gb-btn-pri gb-btn-lg">Crear mi negocio <IcArrowR /></Link>
              <Link href={`${BASE}/entrar`} className="gb-btn gb-btn-out gb-btn-lg"><IcShield /> Entrar con un usuario de prueba</Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
