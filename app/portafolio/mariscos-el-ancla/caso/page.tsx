import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { BASE, FOTOS, MENU_BASE, precio, type Foto } from "../_lib/data";
import { Ancla, Lockup, Ola } from "../_lib/Logo";

export const metadata: Metadata = {
  title: "Caso de estudio — Sitio y reservaciones",
  description: "Proyecto RG-008 de RedGhost: marca, sitio público, reservaciones y menú editable para Mariscos El Ancla, un restaurante ficticio de Tepic.",
  robots: { index: true, follow: true },
};

const BRIEF = [
  ["Nombre", "Mariscos El Ancla"],
  ["Giro", "Restaurante de mariscos familiar"],
  ["Ciudad", "Tepic, Nayarit"],
  ["Capacidad", "96 personas, salón y terraza"],
  ["Público", "Familias, grupos de trabajo y turistas de paso a la costa"],
  ["Diferenciador", "Pescado del día de San Blas y recetas de la casa"],
  ["Problema", "Reservaciones por teléfono y menú impreso que no se actualiza"],
  ["Objetivo digital", "Que el cliente vea la carta real y aparte su mesa en un minuto"],
];

const PERSONALIDAD = [
  ["Fresca", "como el producto: mucho aire, fotos de comida reales."],
  ["Familiar", "habla de tú, sin pretensiones de restaurante de lujo."],
  ["Costera", "colores de mar y arena, sin caer en el cliché de redes y conchas."],
  ["Clara", "precios visibles con IVA incluido y horarios fáciles de leer."],
];

const PALETA = [
  { n: "Azul marino", hex: "#0E2A3A", uso: "Encabezado, bandas y pie" },
  { n: "Océano", hex: "#1D6F80", uso: "Fondos secundarios" },
  { n: "Turquesa", hex: "#2FA3AB", uso: "Acentos, precios y olas" },
  { n: "Crema", hex: "#F4EAD9", uso: "Botones sobre fondo oscuro" },
  { n: "Papel", hex: "#F2E8D6", uso: "Fondo con textura" },
  { n: "Coral", hex: "#EF765B", uso: "Solo para «Agotado hoy»" },
];

const MAPA = [
  { r: "/", n: "Inicio", d: "Carrusel de platillos, menú por categoría, especialidades, historia, galería y reservación rápida" },
  { r: "/menu", n: "Menú", d: "Carta completa por categoría, con precios y lo agotado del día" },
  { r: "/especialidades", n: "Especialidades", d: "Los platillos de la casa y cómo se prepara el zarandeado" },
  { r: "/nosotros", n: "Nosotros", d: "Historia desde 2009, la familia Ramos y sus valores" },
  { r: "/galeria", n: "Galería", d: "Mosaico de platillos y ambiente con créditos" },
  { r: "/reservaciones", n: "Reservaciones", d: "Día, personas, hora y datos; queda pendiente de confirmar" },
  { r: "/contacto", n: "Contacto", d: "Dirección, estacionamiento, horario, teléfono y mapa" },
  { r: "/admin", n: "Panel", d: "Recepción de reservaciones y edición del menú (sin índice)" },
];

const CLIENTES = [
  {
    t: "La familia del domingo",
    d: "Mamá de 38 años que organiza la comida con abuelos y niños. Busca desde el celular si hay lugar para 9 y si hay algo sin picante.",
    q: "Necesita: apartar mesa grande sin llamar, ver precios antes de ir.",
  },
  {
    t: "La comida de trabajo",
    d: "Gerente de 45 años que invita a un cliente. Quiere un lugar seguro, con estacionamiento y servicio rápido.",
    q: "Necesita: horario claro, ubicación, confirmación que pueda reenviar.",
  },
  {
    t: "El turista de paso",
    d: "Pareja que va rumbo a San Blas o la Riviera y busca «mariscos en Tepic» en Google Maps.",
    q: "Necesita: saber si está abierto ahora, ver las especialidades y llegar.",
  },
];

// The brief's sample order, reconstructed from the menu prices.
const id = (x: string) => MENU_BASE.find((p) => p.id === x)!;
const PEDIDO = [
  { p: id("aguachile"), c: 2 },
  { p: id("ceviche-camaron"), c: 1 },
  { p: id("tacos-gobernador"), c: 2 },
  { p: id("agua-limon"), c: 3 },
];
const TOTAL = PEDIDO.reduce((s, x) => s + x.p.precio * x.c, 0);

const INCONSISTENCIAS = [
  {
    t: "El total del pedido de ejemplo no cuadra",
    d: `Con los precios del propio brief, el pedido suma ${precio(TOTAL)} y no $1,015. Las bebidas aparecen en la cuenta pero no en la carta, así que se agregó una categoría de bebidas con precio.`,
    s: "Los totales siempre se calculan desde la carta; nadie los escribe a mano.",
  },
  {
    t: "No se dice si los precios incluyen IVA",
    d: "En México el precio al público debe incluir impuestos. Si el sistema lo sumara aparte, la cuenta saldría 16% más cara que la carta.",
    s: "Precio de carta = precio final. El IVA se desglosa solo en la factura.",
  },
  {
    t: "El estado del pedido es por mesa, no por platillo",
    d: "Un ceviche sale en 5 minutos y un zarandeado en 40. Si todo el pedido tiene un solo estado, cocina no puede avisar lo que ya está listo.",
    s: "Cada platillo lleva su propio estado: en espera, preparando, listo, entregado.",
  },
  {
    t: "¿Cuándo se descuenta el inventario?",
    d: "Si se descuenta al tomar la orden, un pedido cancelado deja el inventario mal. Si se descuenta al cobrar, cocina pudo usar producto que ya no había.",
    s: "Se descuenta cuando cocina empieza a preparar; si se cancela antes, no se toca.",
  },
  {
    t: "Las reservaciones no tienen tolerancia",
    d: "Sin una regla, una mesa confirmada se queda apartada toda la tarde aunque el cliente no llegue.",
    s: "Se respeta 15 minutos. Después recepción la marca como «No llegó» y se libera.",
  },
  {
    t: "Las unidades de inventario se mezclan",
    d: "El camarón se compra por kilo y se sirve por gramos; el limón se compra por caja y se usa por pieza.",
    s: "Cada insumo tiene unidad de compra, unidad de uso y su conversión.",
  },
  {
    t: "Tres roles no alcanzan",
    d: "El brief pide Admin, Gerente y Consulta, pero un mesero no debe ver la caja ni cocina debe poder cobrar.",
    s: "Siete roles: dueño, gerente, recepción, mesero, cocina, caja y consulta.",
  },
  {
    t: "Una cuenta cerrada no se debe editar",
    d: "Si se corrige una cuenta ya pagada, el corte de caja deja de coincidir con lo que entró.",
    s: "Las correcciones se registran como movimientos de ajuste con motivo y usuario.",
  },
];

const FASES = [
  {
    n: "A",
    t: "Sitio público, reservaciones y menú",
    estado: "Hecho en este demo",
    items: ["Sitio de 7 páginas, responsive y con SEO local", "Reservaciones con turnos y cupo", "Recepción: confirmar, rechazar, llegó, no llegó", "Menú editable: precio, disponibilidad, foto"],
  },
  {
    n: "B",
    t: "Operación del salón",
    estado: "Siguiente",
    items: ["Mesas y comandas desde tablet", "Pantalla de cocina con estado por platillo", "Caja, cuentas divididas y propinas", "Todo en tiempo real entre dispositivos"],
  },
  {
    n: "C",
    t: "Inventario y reportes",
    estado: "Después",
    items: ["Insumos con unidades y conversiones", "Descuento automático por receta", "Alertas de mínimo y compras", "Ventas por platillo, día y mesero"],
  },
];

const ENTIDADES = [
  ["Platillo", "categoría, nombre, descripción, precio, foto, disponible, especialidad"],
  ["Reservación", "folio, fecha, hora, personas, zona, ocasión, contacto, estado, historial"],
  ["Mesa", "número, zona, lugares, estado (libre, ocupada, por limpiar)"],
  ["Comanda", "mesa, mesero, platillos con estado propio, notas"],
  ["Cuenta", "comanda, pagos, propina, cerrada; ajustes como movimientos"],
  ["Insumo", "unidad de compra, unidad de uso, conversión, existencia, mínimo"],
  ["Usuario", "nombre, rol, PIN para tablets del salón"],
];

const ENTREGABLES = [
  "Identidad: logotipo, paleta y tipografía",
  "Mapa del sitio y wireframes",
  "Sitio público de 7 páginas",
  "Reservaciones con turnos, cupo y folio",
  "Panel de recepción",
  "Menú editable que actualiza el sitio",
  "Revisión del brief con 8 inconsistencias",
  "Arquitectura y fases para producción",
];

const MOOD: Foto[] = [FOTOS.zarandeado, FOTOS.palapaTecho, FOTOS.coctel, FOTOS.panga, FOTOS.torre, FOTOS.sombrillas];
const CREDITOS: Foto[] = Object.values(FOTOS);

function Sec({ n, t, children, tono }: { n: string; t: string; children: React.ReactNode; tono?: "sand" | "navy" }) {
  return (
    <section className={`ma-cs-sec ${tono ? `ma-section-${tono}` : ""}`}>
      <div className="ma-wrap">
        <p className="ma-label">{n}</p>
        <h2 className="ma-h2">{t}</h2>
        <div className="ma-cs-body">{children}</div>
      </div>
    </section>
  );
}

export default function Caso() {
  return (
    <div className="ma-cs">
      <div className="ma-cs-top">
        <div className="ma-wrap ma-cs-top-in">
          <Link href="/portafolio" className="ma-cs-back">← Portafolio</Link>
          <div className="ma-cs-top-links">
            <Link href={BASE} className="ma-btn ma-btn-sm ma-btn-ghost">Ver el sitio</Link>
            <Link href={`${BASE}/admin`} className="ma-btn ma-btn-sm ma-btn-main">Abrir el panel</Link>
          </div>
        </div>
      </div>

      <header className="ma-cs-hero">
        <div className="ma-wrap ma-cs-hero-in">
          <div>
            <p className="ma-label">Caso de estudio · RG-008</p>
            <h1 className="ma-h1">Mariscos El Ancla</h1>
            <p className="ma-lead">
              Sitio público con reservaciones y un menú que el restaurante edita solo. El cliente ve la carta
              real y aparta su mesa en un minuto; recepción confirma desde el panel.
            </p>
            <dl className="ma-cs-facts">
              <div><dt>Cliente</dt><dd>Ficticio, Tepic</dd></div>
              <div><dt>Alcance</dt><dd>Fase A de 3</dd></div>
              <div><dt>Stack</dt><dd>Next.js · React · TypeScript</dd></div>
            </dl>
          </div>
          <div className="ma-cs-hero-img">
            <Image src={FOTOS.hero.src} alt={FOTOS.hero.alt} fill sizes="(max-width: 900px) 100vw, 50vw" priority />
          </div>
        </div>
      </header>

      <Sec n="01" t="El brief">
        <dl className="ma-cs-brief">
          {BRIEF.map(([k, v]) => (
            <div key={k}><dt>{k}</dt><dd>{v}</dd></div>
          ))}
        </dl>
        <p className="ma-cs-note">
          El brief original pedía un sistema completo de restaurante. Se dividió en tres fases y se empezó por lo
          que ve el cliente, que es lo que trae dinero; la administración puede ser más sencilla.
        </p>
      </Sec>

      <Sec n="02" t="Marca" tono="sand">
        <div className="ma-cs-brand">
          <div className="ma-cs-logo">
            <Lockup size={56} />
            <div className="ma-cs-logo-dark"><Lockup size={44} /></div>
            <div className="ma-cs-logo-mark"><Ancla size={72} /></div>
          </div>
          <div>
            <h3 className="ma-h3">Un ancla que también es ola</h3>
            <p className="ma-cs-p">
              El ancla dice «nos quedamos aquí», un negocio de familia con 15 años en la misma calle. La ola en la base
              la conecta con el mar y se repite en todo el sitio como separador. Se dibuja solo con líneas, así que
              funciona en el letrero, el menú impreso y el ícono de la app.
            </p>
            <ul className="ma-cs-pers">
              {PERSONALIDAD.map(([t, d]) => (
                <li key={t}><strong>{t}</strong> {d}</li>
              ))}
            </ul>
          </div>
        </div>

        <h3 className="ma-h3 ma-cs-sub">Paleta</h3>
        <ul className="ma-cs-paleta">
          {PALETA.map((c) => (
            <li key={c.hex}>
              <span style={{ background: c.hex }} />
              <strong>{c.n}</strong>
              <code>{c.hex}</code>
              <small>{c.uso}</small>
            </li>
          ))}
        </ul>

        <h3 className="ma-h3 ma-cs-sub">Tipografía</h3>
        <div className="ma-cs-type">
          <div><p className="ma-cs-type-a">Bitter</p><small>Slab pesada para títulos, logotipo y nombres de platillos</small></div>
          <div><p className="ma-cs-type-b">¡Te esperamos!</p><small>Caveat, a mano, solo para frases de bienvenida</small></div>
          <div><p className="ma-cs-type-c">Inter para el texto corrido, los botones, los precios y el panel.</p><small>Lectura</small></div>
        </div>

        <h3 className="ma-h3 ma-cs-sub">Estilo fotográfico</h3>
        <p className="ma-cs-p">Comida de cerca con luz natural, madera y palapa. Nada de fotos de banco con modelos sonriendo.</p>
        <div className="ma-cs-mood">
          {MOOD.map((f) => (
            <div key={f.src}><Image src={f.src} alt={f.alt} fill sizes="(max-width: 700px) 50vw, 33vw" /></div>
          ))}
        </div>
      </Sec>

      <Sec n="03" t="Mapa del sitio y wireframes">
        <ol className="ma-cs-mapa">
          {MAPA.map((m) => (
            <li key={m.r}>
              <Link href={`${BASE}${m.r === "/" ? "" : m.r}`}><code>{m.r}</code><strong>{m.n}</strong></Link>
              <span>{m.d}</span>
            </li>
          ))}
        </ol>

        <div className="ma-cs-wires">
          <figure>
            <div className="ma-wf ma-wf-desk">
              <i className="w-bar" /><i className="w-hero" /><i className="w-row3" /><i className="w-row3" /><i className="w-split" /><i className="w-cta" />
            </div>
            <figcaption>Inicio, escritorio: hero con foto, 3 especialidades, carta en dos columnas, historia y reservación.</figcaption>
          </figure>
          <figure>
            <div className="ma-wf ma-wf-mob">
              <i className="w-bar" /><i className="w-hero" /><i className="w-card" /><i className="w-card" /><i className="w-list" /><i className="w-fixed" />
            </div>
            <figcaption>Móvil: barra fija abajo con Llamar, Reservar y Cómo llegar, al alcance del pulgar.</figcaption>
          </figure>
          <figure>
            <div className="ma-wf ma-wf-mob">
              <i className="w-bar" /><i className="w-chips" /><i className="w-chips" /><i className="w-grid" /><i className="w-list" /><i className="w-cta" />
            </div>
            <figcaption>Reservación en 4 pasos: día, personas, hora y datos. Solo se muestran horas con lugar.</figcaption>
          </figure>
        </div>
      </Sec>

      <Sec n="04" t="Cliente ideal" tono="sand">
        <div className="ma-cs-cards">
          {CLIENTES.map((c) => (
            <article key={c.t} className="ma-cs-card">
              <h3 className="ma-h3">{c.t}</h3>
              <p className="ma-cs-p">{c.d}</p>
              <p className="ma-cs-need">{c.q}</p>
            </article>
          ))}
        </div>
      </Sec>

      <Sec n="05" t="Lo que el brief no resolvía">
        <p className="ma-cs-p ma-cs-intro">
          Antes de programar se revisó el brief completo. Estas ocho cosas habrían causado errores en la cuenta,
          el inventario o el servicio si se programaban tal cual.
        </p>

        <div className="ma-cs-ticket">
          <p className="ma-cs-ticket-h">Pedido de ejemplo del brief, recalculado</p>
          <table>
            <tbody>
              {PEDIDO.map(({ p, c }) => (
                <tr key={p.id}><td>{c} × {p.nombre}</td><td>{precio(p.precio * c)}</td></tr>
              ))}
            </tbody>
            <tfoot>
              <tr><td>Total real (IVA incluido)</td><td>{precio(TOTAL)}</td></tr>
              <tr className="is-wrong"><td>Total que decía el brief</td><td>$1,015</td></tr>
            </tfoot>
          </table>
        </div>

        <ol className="ma-cs-inc">
          {INCONSISTENCIAS.map((x, i) => (
            <li key={x.t}>
              <span className="ma-cs-num">{String(i + 1).padStart(2, "0")}</span>
              <div>
                <h3 className="ma-h3">{x.t}</h3>
                <p className="ma-cs-p">{x.d}</p>
                <p className="ma-cs-sol"><strong>Decisión:</strong> {x.s}</p>
              </div>
            </li>
          ))}
        </ol>
      </Sec>

      <Sec n="06" t="Cómo funciona el demo" tono="navy">
        <div className="ma-cs-flow">
          <div>
            <p className="ma-cs-step">1</p>
            <h3 className="ma-h3">El cliente reserva</h3>
            <p className="ma-cs-p">Elige día, personas y hora. Recibe un folio y su reservación queda «Pendiente».</p>
          </div>
          <div>
            <p className="ma-cs-step">2</p>
            <h3 className="ma-h3">Recepción confirma</h3>
            <p className="ma-cs-p">En el panel aparece marcada como nueva. Al confirmarla, la pantalla del cliente cambia sola.</p>
          </div>
          <div>
            <p className="ma-cs-step">3</p>
            <h3 className="ma-h3">El día de la visita</h3>
            <p className="ma-cs-p">Se marca «Llegó» o, pasados 15 minutos, «No llegó» y la mesa se libera.</p>
          </div>
          <div>
            <p className="ma-cs-step">4</p>
            <h3 className="ma-h3">El menú se edita</h3>
            <p className="ma-cs-p">Cambiar un precio o marcar algo como agotado se ve al instante en la carta pública.</p>
          </div>
        </div>
        <p className="ma-cs-note ma-cs-note-light">
          Para probarlo abre el sitio y el panel en dos pestañas. Los datos viven en el navegador (localStorage) y
          se sincronizan entre pestañas; no hay servidor, así que nadie más ve tus pruebas. El panel tiene un botón
          para reiniciar el demo.
        </p>
        <div className="ma-cs-cta">
          <Link href={`${BASE}/reservaciones`} className="ma-btn ma-btn-main">Hacer una reservación</Link>
          <Link href={`${BASE}/admin`} className="ma-btn ma-btn-light">Abrir el panel</Link>
        </div>
      </Sec>

      <Sec n="07" t="Cómo sería en producción">
        <div className="ma-cs-arq">
          <div>
            <h3 className="ma-h3">Arquitectura</h3>
            <ul className="ma-cs-list">
              <li>Next.js en Vercel: el sitio público se genera estático y carga rápido en datos móviles.</li>
              <li>Base de datos PostgreSQL (Supabase) con reglas por rol en cada tabla.</li>
              <li>Tiempo real para que recepción, salón y cocina vean lo mismo sin recargar.</li>
              <li>Confirmación por WhatsApp Business con el folio y un enlace para cancelar.</li>
              <li>Fotos del menú en almacenamiento con redimensionado automático.</li>
            </ul>
          </div>
          <div>
            <h3 className="ma-h3">Modelo de datos</h3>
            <dl className="ma-cs-model">
              {ENTIDADES.map(([k, v]) => (
                <div key={k}><dt>{k}</dt><dd>{v}</dd></div>
              ))}
            </dl>
          </div>
        </div>

        <h3 className="ma-h3 ma-cs-sub">Fases de desarrollo</h3>
        <div className="ma-cs-fases">
          {FASES.map((f) => (
            <article key={f.n} className={`ma-cs-fase ${f.n === "A" ? "is-done" : ""}`}>
              <p className="ma-cs-fase-n">Fase {f.n}</p>
              <h4>{f.t}</h4>
              <p className="ma-cs-fase-e">{f.estado}</p>
              <ul>{f.items.map((i) => <li key={i}>{i}</li>)}</ul>
            </article>
          ))}
        </div>
      </Sec>

      <Sec n="08" t="Entregables" tono="sand">
        <ul className="ma-cs-ent">
          {ENTREGABLES.map((e) => <li key={e}>{e}</li>)}
        </ul>
      </Sec>

      <section className="ma-cs-sec">
        <div className="ma-wrap">
          <p className="ma-label">Créditos</p>
          <p className="ma-cs-p">
            Negocio, nombres, teléfono y dirección son ficticios. Las fotografías son de{" "}
            <a href="https://unsplash.com" target="_blank" rel="noreferrer">Unsplash</a>:
          </p>
          <ul className="ma-cs-creditos">
            {CREDITOS.map((f) => (
              <li key={f.src}>
                <a href={`https://unsplash.com/photos/${f.unsplash}`} target="_blank" rel="noreferrer">{f.autor}</a>
              </li>
            ))}
          </ul>
          <Ola className="ma-ola-short" />
          <p className="ma-cs-p">
            Proyecto de portafolio de <Link href="/portafolio">RedGhost</Link>.
          </p>
        </div>
      </section>
    </div>
  );
}
