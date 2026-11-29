import type { Metadata } from "next";
import Link from "next/link";
import { BASE, PLAN_LIST, ROLES, pesos, pub } from "../_lib/data";
import { DEMO_USERS } from "../_lib/seed";
import { IcArrowR, Lockup, Mark } from "../_lib/ui";
import "./caso.css";

export const metadata: Metadata = {
  title: "Caso de estudio — SaaS de reservaciones",
  description: "Proyecto RG-009 de RedGhost: GhostBooking, un SaaS de reservaciones para varios negocios con motor de disponibilidad, aislamiento por negocio, roles, planes y panel administrativo.",
  robots: { index: true, follow: true },
};

const BRIEF = [
  ["Producto", "GhostBooking, SaaS de reservaciones"],
  ["Lema", "«Tu tiempo, bajo control.»"],
  ["Base", "Tepic, Nayarit · precios en MXN"],
  ["Para quién", "Barberías, restaurantes, consultorios y cualquier negocio con agenda"],
  ["Problema", "Citas por WhatsApp y libreta: empalmes, olvidos y clientes que no llegan"],
  ["Reto técnico", "Muchos negocios en una sola plataforma sin que uno vea los datos de otro"],
  ["Objetivo", "Que el cliente reserve en un minuto, sin cuenta y sin descargar nada"],
  ["Alcance", "Sitio comercial, páginas de reserva, panel y esquema de base de datos"],
];

const PALETA = [
  { n: "Fondo", hex: "#0B0D0F", uso: "Fondo general" },
  { n: "Superficie", hex: "#15191D", uso: "Paneles y barra lateral" },
  { n: "Tarjeta", hex: "#20262B", uso: "Tarjetas y campos" },
  { n: "Texto", hex: "#F5F5F5", uso: "Texto principal" },
  { n: "Verde", hex: "#39D353", uso: "Confirmada" },
  { n: "Cian", hex: "#22D3EE", uso: "Acciones y selección" },
  { n: "Rojo", hex: "#E31B23", uso: "Cancelada o no llegó" },
  { n: "Naranja", hex: "#FF5A00", uso: "Pendiente y avisos" },
];

const EXPERIENCIAS = [
  {
    t: "Sitio comercial",
    d: "Vende el producto: características, precios con los cuatro planes, registro y contacto. Se genera estático.",
    href: BASE, cta: "Ver el sitio",
  },
  {
    t: "Página de cada negocio",
    d: "Lo que ve el cliente final. Cada negocio tiene su enlace, sus colores y su catálogo. Se reserva sin cuenta, solo con nombre y teléfono.",
    href: pub("black-crown"), cta: "Reservar en Black Crown",
  },
  {
    t: "Panel del negocio",
    d: "Inicio con indicadores, calendario por semana o por empleado, recepción, servicios, equipo, clientes y configuración. Lo que ves depende de tu rol.",
    href: `${BASE}/entrar`, cta: "Entrar al panel",
  },
];

const MOTOR = [
  ["Jornada", "Toma el horario del negocio para ese día, incluso si cierra después de medianoche."],
  ["Candidatos", "Empleados que hacen el servicio, o mesas donde caben las personas, de la más chica a la más grande."],
  ["Ocupado", "Junta las reservaciones vivas, los descansos y los bloqueos de cada candidato."],
  ["Rejilla", "Prueba cada 15 minutos: el servicio debe caber completo y el tiempo de limpieza no puede chocar con nada."],
  ["Reglas", "Quita lo que ya pasó, lo que no respeta la anticipación mínima y lo que está demasiado lejos."],
  ["Asignación", "Con «el que esté libre», le toca al empleado con menos minutos ese día. En mesas, la más chica libre."],
];

const DECISIONES = [
  {
    t: "La base de datos decide, no la pantalla",
    d: "Esconder un horario ocupado no basta: dos clientes pueden pedirlo en el mismo segundo. En PostgreSQL una restricción de exclusión impide que dos reservaciones vivas del mismo empleado o mesa se encimen. La segunda recibe «Alguien acaba de ganar ese horario».",
  },
  {
    t: "Cada fila sabe de qué negocio es",
    d: "Todas las tablas llevan org_id y las llaves foráneas son compuestas (org_id, id). Así es imposible que una reservación de Black Crown apunte a un barbero de otro negocio, aunque alguien se salte la API.",
  },
  {
    t: "El navegador nunca manda el negocio",
    d: "La página pública manda el slug y el servidor lo traduce. El panel guarda el negocio elegido como preferencia, pero cada consulta pasa por RLS: con un org_id ajeno se ven cero filas.",
  },
  {
    t: "El público no toca tablas",
    d: "El visitante anónimo no puede leer clientes, reservaciones ni empleados. Solo usa una vista del catálogo y dos funciones: consultar disponibilidad y crear una reservación.",
  },
  {
    t: "Nada se borra",
    d: "Una reservación cancelada conserva su historial con quién la cambió, cuándo y por qué. Los servicios y empleados se archivan, así los reportes viejos siguen cuadrando.",
  },
  {
    t: "Clientes sin duplicados",
    d: "El cliente se identifica por su teléfono normalizado a +52. Si alguien reserva dos veces con el mismo número, es la misma persona. Los posibles repetidos por nombre se fusionan desde el panel.",
  },
];

const ROL_LISTA = Object.values(ROLES).sort((a, b) => b.rango - a.rango);

const ESTADOS_FLUJO = [
  ["Pendiente", "orange"], ["Confirmada", "green"], ["Llegó", "cyan"], ["En servicio", "cyan"], ["Terminada", "gray"],
] as const;

const ENTREGABLES = [
  "Marca: logotipo, paleta y tipografía",
  "Documento de arquitectura con 33 preguntas respondidas",
  "Esquema PostgreSQL, RLS y funciones para Supabase",
  "Motor de disponibilidad en TypeScript con pruebas",
  "Sitio comercial con planes y registro",
  "Página pública de reservas para tres negocios",
  "Panel: calendario, recepción, clientes y configuración",
  "Seis roles con permisos revisados en cada escritura",
];

function Sec({ n, t, children, alt }: { n: string; t: string; children: React.ReactNode; alt?: boolean }) {
  return (
    <section className={`gbc-sec ${alt ? "is-alt" : ""}`}>
      <div className="gb-wrap">
        <p className="gb-eyebrow">{n}</p>
        <h2 className="gb-h2">{t}</h2>
        <div className="gbc-body">{children}</div>
      </div>
    </section>
  );
}

// Static picture of the week calendar, drawn with CSS (the real one lives in the panel).
const MOCK: (null | { n: string; s: string; c: string })[][] = [
  [{ n: "Luis H.", s: "Fade · 10:00", c: "green" }, null, { n: "Iván R.", s: "Barba · 10:15", c: "orange" }, null],
  [null, { n: "Diego P.", s: "Corte · 11:00", c: "green" }, null, { n: "Tomás V.", s: "Clásico · 11:30", c: "cyan" }],
  [{ n: "Ana G.", s: "Ceja · 12:00", c: "red" }, null, { n: "Raúl M.", s: "Corte + barba", c: "green" }, null],
];

export default function Caso() {
  return (
    <div className="gbc">
      <div className="gbc-top">
        <div className="gb-wrap gbc-top-in">
          <Link href="/portafolio" className="gbc-back">← Portafolio</Link>
          <div className="gb-actions">
            <Link href={BASE} className="gb-btn gb-btn-sm gb-btn-ghost">Ver el sitio</Link>
            <Link href={`${BASE}/entrar`} className="gb-btn gb-btn-sm gb-btn-pri">Abrir el panel</Link>
          </div>
        </div>
      </div>

      <header className="gbc-hero">
        <div className="gb-wrap gbc-hero-in">
          <div>
            <p className="gb-eyebrow">Caso de estudio · RG-009</p>
            <h1 className="gb-h1">GhostBooking</h1>
            <p className="gb-lead">
              Un SaaS de reservaciones donde varios negocios comparten la plataforma sin ver los datos de los demás.
              El cliente aparta su lugar en un minuto y el negocio maneja su agenda, su equipo y su recepción desde un panel.
            </p>
            <dl className="gbc-facts">
              <div><dt>Cliente</dt><dd>Producto ficticio, Tepic</dd></div>
              <div><dt>Alcance</dt><dd>MVP completo</dd></div>
              <div><dt>Stack</dt><dd>Next.js · TypeScript · PostgreSQL</dd></div>
            </dl>
          </div>
          <div className="gbc-mock" aria-hidden="true">
            <div className="gbc-mock-h"><b>Semana del 23</b><span><i className="is-green" />Confirmada <i className="is-orange" />Pendiente</span></div>
            <div className="gbc-mock-grid">
              <span /><b>Lun</b><b>Mar</b><b className="is-today">Mié</b><b>Jue</b>
              {MOCK.map((fila, i) => (
                <div key={i} className="gbc-mock-row">
                  <span>{10 + i}:00</span>
                  {fila.map((c, j) => c
                    ? <i key={j} className={`is-${c.c}`}><strong>{c.n}</strong>{c.s}</i>
                    : <i key={j} className="is-free">+</i>)}
                </div>
              ))}
            </div>
          </div>
        </div>
      </header>

      <Sec n="01" t="El brief">
        <dl className="gbc-brief">
          {BRIEF.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}
        </dl>
        <p className="gbc-note">
          Se empezó por lo que ve el cliente final, que es lo que hace que un negocio pague: una página de reservas
          rápida, clara y sin errores. El panel tiene un diseño más sencillo, pero las mismas reglas.
        </p>
      </Sec>

      <Sec n="02" t="Marca" alt>
        <div className="gbc-brand">
          <div className="gbc-logo">
            <Lockup />
            <div className="gbc-logo-mark"><Mark /></div>
          </div>
          <div>
            <h3 className="gb-h3">Un fantasma que cuida tu agenda</h3>
            <p className="gbc-p">
              El fantasma viene de la familia RedGhost: trabaja sin que lo veas. La interfaz es oscura para que lo único
              que brille sea la información, y los colores no son decoración: cada uno dice en qué estado está una reservación.
            </p>
            <div className="gbc-flow" aria-label="Estados de una reservación">
              {ESTADOS_FLUJO.map(([t, c], i) => (
                <span key={t}>{i > 0 && <IcArrowR />}<span className={`gb-badge is-${c}`}><i />{t}</span></span>
              ))}
            </div>
          </div>
        </div>

        <h3 className="gb-h3 gbc-sub">Paleta</h3>
        <ul className="gbc-paleta">
          {PALETA.map((c) => (
            <li key={c.hex}>
              <span style={{ background: c.hex }} />
              <strong>{c.n}</strong>
              <code>{c.hex}</code>
              <small>{c.uso}</small>
            </li>
          ))}
        </ul>

        <h3 className="gb-h3 gbc-sub">Tipografía</h3>
        <div className="gbc-type">
          <div><p className="gbc-type-a">Space Grotesk</p><small>Títulos, cifras y logotipo</small></div>
          <div><p className="gbc-type-b">Inter para el texto, los botones y los formularios del panel.</p><small>Lectura</small></div>
          <div><p className="gbc-type-c">GB-4821 · 10:30</p><small>JetBrains Mono para folios, horas y datos</small></div>
        </div>
      </Sec>

      <Sec n="03" t="Tres experiencias, un solo producto">
        <div className="gbc-cards">
          {EXPERIENCIAS.map((x, i) => (
            <article key={x.t} className="gbc-card">
              <span className="gbc-num">{String(i + 1).padStart(2, "0")}</span>
              <h3 className="gb-h3">{x.t}</h3>
              <p className="gbc-p">{x.d}</p>
              <Link href={x.href} className="gbc-link">{x.cta} <IcArrowR /></Link>
            </article>
          ))}
        </div>
        <p className="gbc-note">
          Hay tres negocios de ejemplo que muestran los dos modos del producto: <Link href={pub("black-crown")}>Black Crown Barber Club</Link> y{" "}
          <Link href={pub("dental-rios")}>Consultorio Dental Ríos</Link> reservan por empleado, y{" "}
          <Link href={pub("mariscos-el-ancla")}>Mariscos El Ancla</Link> reserva por mesa según cuántas personas van.
        </p>
      </Sec>

      <Sec n="04" t="El motor de disponibilidad" alt>
        <p className="gbc-p gbc-intro">
          Es el corazón del producto: decide qué horarios se ofrecen. Está escrito en TypeScript puro, sin dependencias,
          para que el mismo archivo corra en el navegador y en el servidor. Tiene pruebas para descansos, cruce de medianoche,
          zonas horarias, mesas y conflictos.
        </p>
        <ol className="gbc-steps">
          {MOTOR.map(([t, d], i) => (
            <li key={t}>
              <span className="gbc-num">{i + 1}</span>
              <div><h3 className="gb-h3">{t}</h3><p className="gbc-p">{d}</p></div>
            </li>
          ))}
        </ol>
        <p className="gbc-note">
          Un corte de 45 minutos a las 19:30 no se ofrece si el negocio cierra a las 20:00. Un grupo de 2 no ocupa la mesa
          de 8 mientras haya una de 2 libre. México quitó el horario de verano en 2022, pero la frontera no: las pruebas
          incluyen Tijuana el día del cambio.
        </p>
      </Sec>

      <Sec n="05" t="Decisiones de arquitectura">
        <ol className="gbc-dec">
          {DECISIONES.map((x, i) => (
            <li key={x.t}>
              <span className="gbc-num">{String(i + 1).padStart(2, "0")}</span>
              <div><h3 className="gb-h3">{x.t}</h3><p className="gbc-p">{x.d}</p></div>
            </li>
          ))}
        </ol>
        <div className="gbc-code" aria-label="Fragmento del esquema">
          <pre>{`-- Del esquema real (001_esquema.sql): la base rechaza el empalme
alter table reservations add constraint reservations_no_overlap_staff
  exclude using gist (employee_id with =, tstzrange(starts_at, blocks_until, '[)') with &&)
  where (employee_id is not null and status in ('pending','confirmed','checked_in','in_service'));`}</pre>
        </div>
      </Sec>

      <Sec n="06" t="Roles y planes" alt>
        <div className="gbc-split">
          <div>
            <h3 className="gb-h3">Seis roles</h3>
            <p className="gbc-p">Cada botón del panel se esconde según el rol, y cada escritura vuelve a revisar el permiso, igual que lo haría RLS en la base.</p>
            <dl className="gbc-roles">
              {ROL_LISTA.map((r) => <div key={r.nombre}><dt>{r.nombre}</dt><dd>{r.resumen}</dd></div>)}
            </dl>
          </div>
          <div>
            <h3 className="gb-h3">Cuatro planes</h3>
            <p className="gbc-p">El plan pone límites reales: empleados, reservaciones al mes y modo por mesas. El panel avisa cuando vas en 80%.</p>
            <ul className="gbc-plans">
              {PLAN_LIST.map((p) => (
                <li key={p.id} className={p.destacado ? "is-on" : undefined}>
                  <b>{p.nombre}</b>
                  <strong>{p.precio === null ? "A la medida" : <>{pesos(p.precio)}<small> /mes</small></>}</strong>
                  <span>{p.para}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </Sec>

      <Sec n="07" t="Cómo probar la demo">
        <p className="gbc-p gbc-intro">
          No hay servidor: los datos viven en tu navegador y se generan con una semilla relativa a hoy, así que siempre hay
          agenda. Nadie más ve tus pruebas. Entra con cualquiera de estos usuarios para ver cómo cambia el panel según el rol:
        </p>
        <ul className="gbc-users">
          {DEMO_USERS.map((u) => <li key={u.id}><b>{u.nombre}</b><span>{u.descripcion}</span></li>)}
        </ul>
        <p className="gbc-note">
          Prueba esto: abre la página de Black Crown en dos pestañas y reserva la misma hora en las dos. La segunda recibe
          «Alguien acaba de ganar ese horario», igual que pasaría con la restricción de la base de datos.
        </p>
        <div className="gb-actions gbc-cta">
          <Link href={pub("black-crown")} className="gb-btn gb-btn-pri gb-btn-lg">Hacer una reservación <IcArrowR /></Link>
          <Link href={`${BASE}/entrar`} className="gb-btn gb-btn-out gb-btn-lg">Entrar al panel</Link>
        </div>
      </Sec>

      <Sec n="08" t="Entregables" alt>
        <ul className="gbc-ent">
          {ENTREGABLES.map((e) => <li key={e}>{e}</li>)}
        </ul>
        <p className="gbc-note">
          Para producción falta conectar el esquema a un proyecto de Supabase, enviar recordatorios por WhatsApp y correo,
          y cobrar los planes. Todo eso ya está planeado en el documento de arquitectura.
        </p>
      </Sec>

      <section className="gbc-sec">
        <div className="gb-wrap">
          <p className="gb-eyebrow">Créditos</p>
          <p className="gbc-p">
            GhostBooking, los negocios, nombres, teléfonos y direcciones son ficticios. Proyecto de portafolio de{" "}
            <Link href="/portafolio">RedGhost</Link>.
          </p>
        </div>
      </section>
    </div>
  );
}
