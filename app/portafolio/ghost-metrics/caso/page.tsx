import type { Metadata } from "next";
import Link from "next/link";
import { APP, BASE, PLANES, PLAN_ORDER } from "../_lib/data";
import { Lockup, MarkA, MarkB, MarkC } from "../_lib/logos";

export const metadata: Metadata = {
  title: "Caso de estudio — SaaS, dashboard y desarrollo web",
  description:
    "Proyecto RG-006 de RedGhost: marca, manual de identidad, wireframes, arquitectura multiempresa y un dashboard de ventas funcional para GhostMetrics, un cliente ficticio.",
};

const BRIEF = [
  ["Nombre", "GhostMetrics"],
  ["Industria", "Software / SaaS"],
  ["Servicio", "Análisis de datos empresariales"],
  ["Público", "Pequeñas y medianas empresas"],
  ["Nivel de mercado", "Profesional"],
  ["Diferenciador", "Información centralizada y visualización sencilla"],
  ["Competencia", "Plataformas de analítica y gestión empresarial"],
  ["Objetivo digital", "Facilitar la toma de decisiones con datos"],
];

const PERSONALIDAD = [
  ["Tecnológica", "transmite innovación y precisión."],
  ["Profesional", "inspira confianza en el manejo de información."],
  ["Minimalista", "los datos van antes que la decoración."],
  ["Analítica", "cada elemento tiene una función."],
  ["Accesible", "se entiende sin conocimientos especializados."],
];

const PALETA = [
  { n: "Negro profundo", hex: "#090B0F", uso: "Fondo" },
  { n: "Gris industrial", hex: "#15191D", uso: "Tarjetas" },
  { n: "Superficie elevada", hex: "#20262B", uso: "Controles y menús" },
  { n: "Blanco", hex: "#F1F5F9", uso: "Texto principal" },
  { n: "Cian tecnológico", hex: "#22D3EE", uso: "Interacción e información" },
  { n: "Verde positivo", hex: "#39D353", uso: "Crecimiento" },
  { n: "Rojo de alerta", hex: "#E31B23", uso: "Caídas y alertas" },
];

const SITIO = [
  { r: "", n: "Inicio", d: "Propuesta, beneficios y vista previa con datos reales de la demo" },
  { r: "/caracteristicas", n: "Características", d: "Qué hace cada sección del panel" },
  { r: "/precios", n: "Precios", d: "Cuatro planes, tabla comparativa y preguntas frecuentes" },
  { r: "/nosotros", n: "Nosotros", d: "Por qué existe y cómo se calculan las métricas" },
  { r: "/contacto", n: "Contacto", d: "Formulario validado (en la demo no envía nada)" },
  { r: "/login", n: "Iniciar sesión", d: "Entrar como una de las personas de la demo" },
  { r: "/registro", n: "Registro", d: "Crear un negocio vacío y llenarlo con tus ventas" },
];

const APP_MAPA = [
  { r: "", n: "Resumen", d: "Indicadores, alertas, tendencia y actividad reciente" },
  { r: "/analiticas", n: "Analíticas", d: "Tendencias por día, semana o mes; categorías y horarios" },
  { r: "/ventas", n: "Ventas", d: "Historial con filtros, orden, importación y exportación" },
  { r: "/productos", n: "Productos", d: "Rendimiento por producto y categoría; catálogo" },
  { r: "/reportes", n: "Reportes", d: "CSV y PDF del periodo, con historial de descargas" },
  { r: "/usuarios", n: "Usuarios", d: "Miembros, roles y matriz de permisos" },
  { r: "/configuracion", n: "Configuración", d: "Datos del negocio, zona horaria y plan" },
];

const INCONSISTENCIAS = [
  ["«Ventas 1,284» y «Pedidos 856» no se distinguen.", "Con ventas y partidas, una venta es un pedido. El indicador se cambió a «Unidades vendidas», que sí se puede calcular."],
  ["No se definía qué es «ingreso».", "Ingreso = ventas pagadas, con descuento y sin IVA. Pendientes, canceladas y reembolsadas no suman. Las cantidades se guardan en centavos enteros."],
  ["Faltaba la zona horaria.", "Cada negocio tiene la suya (Tepic: America/Mazatlan, UTC−7). Una venta a las 11 de la noche cuenta en ese día, no en el siguiente como pasaría en UTC."],
  ["No había tabla de membresías.", "Los roles son por negocio: alguien puede ser Owner en uno y Viewer en otro. Se agregó organization_members, la base de todo el aislamiento."],
  ["Las partidas tomaban el precio del producto.", "Cada partida guarda el nombre, la categoría y el precio del momento. Si cambias un precio, los ingresos pasados no cambian."],
  ["Faltaba importar ventas.", "Alex vive en hojas de cálculo y nadie captura miles de ventas a mano. Se agregó importación CSV en todos los planes, con revisión previa y todo o nada."],
  ["«Historial de 30 días» era ambiguo.", "Los datos nunca se borran: el plan solo limita hasta dónde puedes consultar. Si subes de plan, tu historial ya está ahí."],
  ["Usuarios aparece para todos, pero solo Business lo incluye.", "La sección existe en todos los planes y muestra qué se desbloquea, en lugar de esconderse."],
  ["El idioma estaba mezclado.", "Menú, saludo y rutas en español (/dashboard/analiticas, no /analytics)."],
];

const REGLAS = [
  ["Ingreso", "Suma de partidas − descuento, solo ventas pagadas, sin IVA."],
  ["Pedidos", "Ventas pagadas del periodo."],
  ["Unidades", "Piezas de las ventas pagadas."],
  ["Ticket promedio", "Ingreso ÷ pedidos pagados."],
  ["Descuentos", "Se reparten entre partidas por residuo mayor: la suma por producto siempre cuadra al centavo con el total."],
  ["Comparación", "Contra el periodo anterior de la misma duración. Si el anterior es 0, se muestra «—» y no un porcentaje infinito."],
  ["Días", "Se cuentan en la zona horaria del negocio, también para el horario de verano."],
];

const SQL_ESQUEMA = `create table organizations (
  id          uuid primary key default gen_random_uuid(),
  name        text not null,
  plan        text not null default 'starter'
              check (plan in ('starter','professional','business','enterprise')),
  tz          text not null default 'America/Mazatlan',
  created_at  timestamptz not null default now()
);

-- El rol vive en la membresía, no en el usuario.
create table organization_members (
  org_id   uuid not null references organizations on delete cascade,
  user_id  uuid not null references auth.users on delete cascade,
  role     text not null check (role in ('owner','admin','analyst','viewer')),
  primary key (org_id, user_id)
);

create table categories (
  id      uuid primary key default gen_random_uuid(),
  org_id  uuid not null references organizations on delete cascade,
  name    text not null,
  unique (org_id, name)
);

create table products (
  id           uuid primary key default gen_random_uuid(),
  org_id       uuid not null references organizations on delete cascade,
  category_id  uuid references categories,
  name         text not null,
  sku          text,
  price_cents  integer not null check (price_cents >= 0),
  active       boolean not null default true,
  unique (org_id, sku)
);

create table sales (
  id              uuid primary key default gen_random_uuid(),
  org_id          uuid not null references organizations on delete cascade,
  folio           text not null,
  sold_at         timestamptz not null,
  status          text not null
                  check (status in ('pagada','pendiente','cancelada','reembolsada')),
  channel         text not null,
  discount_cents  integer not null default 0 check (discount_cents >= 0),
  created_by      uuid references auth.users,
  unique (org_id, folio)
);

-- Copia del producto al momento de vender.
create table sale_items (
  id                uuid primary key default gen_random_uuid(),
  sale_id           uuid not null references sales on delete cascade,
  org_id            uuid not null references organizations on delete cascade,
  product_id        uuid references products,
  name              text not null,
  category_id       uuid,
  qty               integer not null check (qty > 0),
  unit_price_cents  integer not null check (unit_price_cents >= 0)
);

create table reports (
  id          uuid primary key default gen_random_uuid(),
  org_id      uuid not null references organizations on delete cascade,
  kind        text not null,
  range_from  date not null,
  range_to    date not null,
  format      text not null check (format in ('csv','pdf')),
  created_by  uuid references auth.users,
  created_at  timestamptz not null default now()
);

create index sales_org_sold_at   on sales (org_id, sold_at);
create index sale_items_by_sale  on sale_items (org_id, sale_id);`;

const SQL_RLS = `create function is_member(o uuid, roles text[] default null)
returns boolean
language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from organization_members m
    where m.org_id = o
      and m.user_id = auth.uid()
      and (roles is null or m.role = any (roles))
  );
$$;

alter table sales enable row level security;

create policy "ver ventas de mis negocios" on sales
  for select using (is_member(org_id));

create policy "registrar ventas" on sales
  for insert with check (is_member(org_id, array['owner','admin']));

create policy "cambiar estado" on sales
  for update using (is_member(org_id, array['owner','admin']))
  with check (is_member(org_id, array['owner','admin']));

-- Sin política de delete: una venta se cancela o se reembolsa, no se borra.
-- Las demás tablas siguen el mismo patrón con su org_id.`;

const SQL_CONSULTA = `-- Ingreso por día en la zona horaria del negocio. security invoker:
-- la función corre con los permisos de quien llama, así que el RLS aplica.
create function revenue_by_day(o uuid, d_from date, d_to date)
returns table (day date, revenue_cents bigint, orders bigint)
language sql stable security invoker as $$
  with t as (
    select s.id,
           (s.sold_at at time zone g.tz)::date as day,
           sum(i.qty * i.unit_price_cents) - s.discount_cents as net
    from sales s
    join organizations g on g.id = s.org_id
    join sale_items i on i.sale_id = s.id
    where s.org_id = o
      and s.status = 'pagada'
      and s.sold_at >= (d_from::timestamp at time zone g.tz)
      and s.sold_at <  ((d_to + 1)::timestamp at time zone g.tz)
    group by s.id, day, s.discount_cents
  )
  select day, sum(net)::bigint, count(*) from t group by day order by day;
$$;`;

const QA: { q: string; a: React.ReactNode }[] = [
  {
    q: "1. ¿La arquitectura propuesta es adecuada para un SaaS multiempresa?",
    a: (
      <>
        <p>Sí, con dos cambios: <strong>organization_members</strong> para que el rol sea por negocio y <strong>org_id en cada tabla</strong>, también en sale_items, para que cada política sea una comparación directa y no un join.</p>
        <p>Next.js en Vercel con Supabase alcanza de sobra para PyMEs. Un negocio grande tiene decenas de miles de ventas al año, y PostgreSQL las suma en milisegundos con el índice correcto.</p>
      </>
    ),
  },
  {
    q: "2. ¿Cómo implementarías el aislamiento con Supabase RLS?",
    a: (
      <>
        <p>Con una función <strong>is_member(org_id, roles)</strong> que revisa la membresía del usuario autenticado. Lectura: cualquier miembro. Escritura: según el rol. No existe una política de borrado de ventas.</p>
        <p>El RLS es la defensa real. La interfaz solo oculta botones; aunque alguien llame la API a mano, la base rechaza la operación. La demo replica esto: cada función que modifica datos vuelve a revisar la matriz de permisos.</p>
      </>
    ),
  },
  {
    q: "3. ¿Qué estructura de base de datos recomiendas?",
    a: (
      <ul>
        <li>Ventas como encabezado (folio, fecha, estado, canal, descuento) y <strong>partidas</strong> con copia de nombre, categoría y precio.</li>
        <li>Dinero en <strong>centavos enteros</strong>; fechas en <strong>timestamptz</strong>.</li>
        <li>Folio único por negocio, no global.</li>
        <li>Reportes como registro de qué se generó y quién lo hizo; el archivo se calcula al momento.</li>
      </ul>
    ),
  },
  {
    q: "4. ¿Cómo evitas errores en ingresos y comparaciones?",
    a: (
      <ul>
        <li>Una sola definición de ingreso en funciones puras, usada por tarjetas, gráficas, tablas y reportes.</li>
        <li>Centavos enteros y descuentos repartidos por residuo mayor: las sumas siempre cuadran.</li>
        <li>Días en la zona del negocio; periodo anterior de la misma duración; «—» cuando la base es 0.</li>
        <li>Las gráficas comparativas se alinean desde el final, así «hoy» queda frente a «hace 30 días».</li>
        <li>Se verificó con datos generados: casi 20,000 ventas, 0 diferencias entre la suma por producto y el total.</li>
      </ul>
    ),
  },
  {
    q: "5. ¿Qué se calcula en el servidor y qué en el cliente?",
    a: (
      <>
        <p><strong>Servidor:</strong> todo lo que suma ventas (indicadores, series por día, rankings) con funciones SQL como <strong>revenue_by_day</strong>, y la generación de CSV y PDF. Al navegador solo llegan los resultados agregados.</p>
        <p><strong>Cliente:</strong> filtros de la tabla ya cargada, orden, paginación, formato de números y la interacción de las gráficas.</p>
        <p>En la demo todo corre en el navegador porque no hay servidor; las funciones de cálculo ya están separadas para moverlas tal cual.</p>
      </>
    ),
  },
  {
    q: "6. ¿Cómo harías un sistema escalable de reportes?",
    a: (
      <>
        <p>Para PyMEs, generarlos al momento: el CSV y el PDF salen de las mismas filas, así nunca dicen cosas distintas. Cada descarga queda registrada en la tabla reports.</p>
        <p>Cuando un reporte tarde más de unos segundos, entra una cola: el reporte se pide, un trabajo lo genera, se guarda en Storage y se avisa al usuario. Eso es v2; antes sería complejidad sin necesidad.</p>
      </>
    ),
  },
  {
    q: "7. ¿Qué riesgos de seguridad y rendimiento identificas?",
    a: (
      <ul>
        <li>Olvidar activar RLS en una tabla nueva: se revisa en cada migración.</li>
        <li>Funciones security definer mal usadas: solo is_member lo es; las consultas son security invoker.</li>
        <li>La llave service_role nunca llega al navegador.</li>
        <li>Inyección de fórmulas en CSV exportados (=, +, −, @): se neutralizan.</li>
        <li>Importaciones gigantes: límite de 5,000 filas y validación con Zod antes de escribir.</li>
        <li>Rendimiento: sin el índice (org_id, sold_at), cada indicador recorre la tabla completa.</li>
        <li>Errores que filtran datos: el usuario ve un mensaje claro; el detalle técnico solo queda en el registro del servidor.</li>
      </ul>
    ),
  },
  {
    q: "8. ¿Qué dejarías fuera de la primera versión?",
    a: (
      <ul>
        <li>Pagos reales: el plan se asigna a mano.</li>
        <li>Integraciones con tiendas en línea: el CSV cubre el caso en la v1.</li>
        <li>Reportes programados por correo y la cola de generación.</li>
        <li>Varias monedas y gastos (el brief los menciona, pero ningún indicador los usa).</li>
      </ul>
    ),
  },
];

const HECHO = [
  "Tres propuestas de logotipo",
  "Propuesta elegida y justificada",
  "Manual básico de identidad",
  "Moodboard de referencias",
  "Mapa del sitio",
  "Wireframes de escritorio y móvil",
  "Dashboard, analíticas, tablas y filtros",
  "Página comercial",
  "Esquema de base de datos y RLS",
  "Separación de datos por negocio",
  "Registro e importación de ventas",
  "Indicadores y gráficas calculados de los registros",
  "Filtros por fecha y comparación de periodos",
  "Exportación CSV y PDF",
  "Roles y permisos",
  "Documentación del proyecto",
];

const FUERA = [
  "Supabase en vivo (la demo simula la base en el navegador)",
  "Diseño en Figma (se diseñó directo en código)",
  "Pagos reales e integraciones",
];

export default function Caso() {
  return (
    <div className="gm-cs">
      {/* ---------- portada ---------- */}
      <header className="gm-cs-hero">
        <div className="gm-cs-top">
          <Link href="/portafolio">← Portafolio</Link>
          <span className="gm-mono gm-dim">Proyecto RG-006 · Cliente ficticio</span>
        </div>
        <Lockup />
        <p className="gm-cs-claim">Tus datos. Tus decisiones.</p>
        <dl className="gm-cs-facts">
          <div><dt>Servicio</dt><dd>SaaS + Dashboard + Web</dd></div>
          <div><dt>Ubicación</dt><dd>Tepic, Nayarit, México</dd></div>
          <div><dt>Concepto</dt><dd>Analítica de ventas para PyMEs</dd></div>
          <div><dt>Objetivo</dt><dd>Decidir con datos correctos, no con números inventados</dd></div>
        </dl>
        <div className="gm-actions">
          <Link href={BASE} className="gm-btn gm-btn-pri gm-btn-lg">Ver el sitio</Link>
          <Link href={`${BASE}/login`} className="gm-btn gm-btn-lg">Entrar a la demo</Link>
        </div>
      </header>

      {/* ---------- 01 brief ---------- */}
      <section className="gm-cs-sec">
        <p className="gm-cs-num">01</p>
        <div>
          <h2 className="gm-h2">Brief del negocio</h2>
          <dl className="gm-cs-table">
            {BRIEF.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}
          </dl>
          <p className="gm-cs-note">
            El problema: muchos negocios llevan ventas e ingresos en hojas de cálculo separadas y no saben cómo les va en
            realidad. GhostMetrics junta esa información y la convierte en indicadores fáciles de leer.
          </p>
        </div>
      </section>

      {/* ---------- 02 personalidad ---------- */}
      <section className="gm-cs-sec">
        <p className="gm-cs-num">02</p>
        <div>
          <h2 className="gm-h2">Personalidad de marca</h2>
          <ul className="gm-cs-traits">
            {PERSONALIDAD.map(([t, d]) => <li key={t}><strong>{t}:</strong> {d}</li>)}
          </ul>
          <p className="gm-cs-note">No debe parecer software empresarial antiguo ni un panel de administración genérico.</p>
        </div>
      </section>

      {/* ---------- 03 logos ---------- */}
      <section className="gm-cs-sec">
        <p className="gm-cs-num">03</p>
        <div>
          <h2 className="gm-h2">Tres propuestas de logotipo</h2>
          <div className="gm-cs-logos">
            <figure className="is-chosen">
              <div className="gm-cs-logo-box"><MarkA /></div>
              <figcaption><strong>A · G hexagonal (elegida)</strong>Un hexágono abierto arriba a la derecha que se cierra con una línea de datos terminada en un nodo, en degradado de cian a verde.</figcaption>
            </figure>
            <figure>
              <div className="gm-cs-logo-box"><MarkB /></div>
              <figcaption><strong>B · G de barras</strong>Una G cuadrada que enmarca cuatro barras de una gráfica.</figcaption>
            </figure>
            <figure>
              <div className="gm-cs-logo-box"><MarkC /></div>
              <figcaption><strong>C · Fantasma</strong>Juega con el nombre: una silueta de fantasma con una línea de tendencia.</figcaption>
            </figure>
          </div>
          <div className="gm-cs-why">
            <h3 className="gm-cs-h3" style={{ marginTop: 0 }}>Por qué la A</h3>
            <ul>
              <li><strong>Cumple el brief al pie de la letra:</strong> una G geométrica que representa datos (la línea), conexiones (el nodo) y crecimiento (el punto verde arriba).</li>
              <li><strong>Funciona en tamaño chico:</strong> a 16 px, en la pestaña del navegador, sigue leyéndose como G. La B se vuelve una mancha con rayas.</li>
              <li><strong>Usa los colores con su significado:</strong> el cian es interacción y el verde crecimiento, igual que en la interfaz.</li>
              <li><strong>La C es simpática, pero no es seria:</strong> a un negocio que confía sus números le conviene precisión, no un chiste.</li>
            </ul>
          </div>
        </div>
      </section>

      {/* ---------- 04 manual ---------- */}
      <section className="gm-cs-sec">
        <p className="gm-cs-num">04</p>
        <div>
          <h2 className="gm-h2">Manual básico de identidad</h2>

          <h3 className="gm-cs-h3">Versiones del logotipo</h3>
          <div className="gm-cs-versions">
            <div className="v-dark"><Lockup /></div>
            <div className="v-gray"><Lockup /></div>
            <div className="v-light"><Lockup mono /></div>
            <div className="v-cyan"><Lockup mono /></div>
          </div>
          <p className="gm-dim gm-small">A color sobre fondos oscuros. En una sola tinta sobre fondos claros o de color: los nodos dejan de ser cian y verde.</p>

          <div className="gm-cs-rules">
            <div>
              <h3 className="gm-cs-h3">Área de protección</h3>
              <div className="gm-cs-clear"><div className="gm-cs-clear-in"><MarkA title="" /></div></div>
              <p className="gm-dim gm-small">Alrededor del símbolo, un espacio libre igual al diámetro del nodo cian.</p>
            </div>
            <div>
              <h3 className="gm-cs-h3">Tamaño mínimo</h3>
              <div className="gm-cs-sizes"><MarkA title="" /><MarkA title="" /><MarkA title="" /></div>
              <p className="gm-dim gm-small">Símbolo solo: 16 px. Con el nombre: 24 px de alto, para que GHOSTMETRICS se lea.</p>
            </div>
          </div>

          <h3 className="gm-cs-h3">Paleta de colores</h3>
          <div className="gm-cs-palette">
            {PALETA.map((c) => (
              <div key={c.hex}>
                <span className="gm-cs-swatch" style={{ background: c.hex }} />
                <strong>{c.n}</strong>
                <code>{c.hex}</code>
                <span>{c.uso}</span>
              </div>
            ))}
          </div>
          <p className="gm-dim">
            Cada color tiene un significado: verde es crecimiento, rojo es caída o alerta, cian es lo que se puede tocar. Las
            gráficas con varias series usan una paleta aparte (azul petróleo, violeta, ámbar y magenta), revisada para que se
            distinga también con daltonismo; así el verde y el rojo nunca se confunden con «una categoría más».
          </p>

          <h3 className="gm-cs-h3">Tipografías</h3>
          <div className="gm-cs-type">
            <div><span className="gm-small gm-dim">Space Grotesk · títulos</span><span className="t-title">Tus datos. Tus decisiones.</span></div>
            <div><span className="gm-small gm-dim">Inter · subtítulos y texto</span><span>Los datos no sirven de mucho si no sabes qué hacer con ellos.</span></div>
            <div><span className="gm-small gm-dim">JetBrains Mono · cifras</span><span className="t-num">$286,809 · +25.8 %</span></div>
          </div>
          <p className="gm-dim gm-small">Las cifras van en monoespaciada para que las columnas queden alineadas y un 1 ocupe lo mismo que un 8.</p>

          <h3 className="gm-cs-h3">Moodboard</h3>
          <div className="gm-cs-mood">
            <figure>
              <svg viewBox="0 0 120 60" aria-hidden="true"><polyline points="0,48 20,40 40,44 60,26 80,30 100,12 120,16" fill="none" stroke="#22D3EE" strokeWidth="2" /><polyline points="0,50 20,46 40,48 60,40 80,42 100,34 120,36" fill="none" stroke="#6B7785" strokeWidth="1.5" strokeDasharray="4 4" /></svg>
              <figcaption>Líneas finas: el periodo actual sólido, el anterior punteado.</figcaption>
            </figure>
            <figure>
              <div style={{ display: "grid", gap: 6 }}>
                <span className="gm-mono gm-small gm-dim">Ingresos</span>
                <span className="gm-mono" style={{ fontSize: 22 }}>$41,612</span>
                <span className="gm-mono gm-small" style={{ color: "#39D353" }}>↑ +12.4 %</span>
              </div>
              <figcaption>Tarjetas de indicadores: un número, su cambio y nada más.</figcaption>
            </figure>
            <figure>
              <div style={{ display: "grid", gap: 5 }}>
                {[70, 55, 40, 30].map((w, i) => <span key={w} style={{ display: "block", height: 8, width: `${w}%`, borderRadius: 3, background: ["#139FB5", "#7E5FE0", "#C27A08", "#C9488B"][i] }} />)}
              </div>
              <figcaption>Color por entidad, no por posición: «Café en grano» siempre es azul.</figcaption>
            </figure>
            <figure>
              <div className="gm-mono gm-small" style={{ display: "grid", gap: 4, color: "var(--gm-dim)" }}>
                <span>TN-30282 · $175.00</span><span>TN-30281 · $286.20</span><span>TN-30280 · $227.00</span>
              </div>
              <figcaption>Tablas compactas con cifras alineadas a la derecha.</figcaption>
            </figure>
          </div>

          <div className="gm-cs-dodont">
            <div>
              <h3 className="gm-cs-h3">Sí</h3>
              <ul>
                <li>Fondo oscuro y superficies que suben de tono por capas</li>
                <li>Una sola acción principal en cian por pantalla</li>
                <li>Verde y rojo solo para subir o bajar</li>
                <li>Iconos de línea, sin relleno</li>
              </ul>
            </div>
            <div>
              <h3 className="gm-cs-h3">No</h3>
              <ul>
                <li>Gráficas de pastel en 3D o degradados de arcoíris</li>
                <li>Dos ejes Y en la misma gráfica</li>
                <li>Números escritos a mano en la interfaz</li>
                <li>Deformar, rotar o recolorear el símbolo</li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* ---------- 05 mapa ---------- */}
      <section className="gm-cs-sec">
        <p className="gm-cs-num">05</p>
        <div>
          <h2 className="gm-h2">Mapa del sitio</h2>
          <div className="gm-cs-map">
            <div className="gm-cs-map-col">
              <p>Sitio comercial</p>
              {SITIO.map((x) => <Link key={x.n} href={`${BASE}${x.r}`}>{x.n}<span>{x.d}</span><code>{`${BASE}${x.r || "/"}`}</code></Link>)}
            </div>
            <div className="gm-cs-map-col">
              <p>Aplicación (requiere sesión)</p>
              {APP_MAPA.map((x) => <Link key={x.n} href={`${APP}${x.r}`}>{x.n}<span>{x.d}</span><code>{`/dashboard${x.r}`}</code></Link>)}
            </div>
          </div>
        </div>
      </section>

      {/* ---------- 06 wireframes ---------- */}
      <section className="gm-cs-sec">
        <p className="gm-cs-num">06</p>
        <div>
          <h2 className="gm-h2">Wireframes</h2>
          <div className="gm-wires">
            <figure>
              <div className="wf wf-desk" aria-hidden="true">
                <div className="wf-side"><i /><i /><i /><i /><i /><i /><i /><i /></div>
                <div className="wf-main">
                  <div className="wf-row wf-head"><i /><i /></div>
                  <div className="wf-row wf-kpis"><b>Ingresos</b><b>Pedidos</b><b>Unidades</b><b>Ticket</b></div>
                  <div className="wf-row wf-chart"><b>Ingresos: actual vs. anterior</b></div>
                  <div className="wf-row wf-low"><b>Productos más vendidos</b><b>Canales</b></div>
                </div>
              </div>
              <figcaption>Escritorio · 1440 px · menú lateral fijo</figcaption>
            </figure>
            <figure>
              <div className="wf wf-mob" aria-hidden="true">
                <div className="wf-row wf-head" style={{ gridTemplateColumns: "1fr 24px" }}><i /><i /></div>
                <div className="wf-tabs"><i /><i /><i /><i /></div>
                <div className="wf-row wf-kpis"><b>Ingresos</b><b>Pedidos</b><b>Unid.</b><b>Ticket</b></div>
                <div className="wf-row wf-chart"><b>Tendencia</b></div>
                <div className="wf-row"><b style={{ height: 60 }}>Actividad</b></div>
              </div>
              <figcaption>Móvil · 375 px · menú en pestañas</figcaption>
            </figure>
          </div>
          <p className="gm-dim">
            El orden sigue la regla del brief: lo importante primero. Primero los cuatro indicadores, luego la tendencia contra
            el periodo anterior y abajo el detalle. En el celular, el menú lateral pasa a una fila de pestañas desplazable y los
            indicadores se acomodan de dos en dos.
          </p>
        </div>
      </section>

      {/* ---------- 07 cliente ideal ---------- */}
      <section className="gm-cs-sec">
        <p className="gm-cs-num">07</p>
        <div>
          <h2 className="gm-h2">Cliente ideal</h2>
          <div className="gm-cs-persona">
            <span className="gm-avatar">A</span>
            <div>
              <h3>Alex, 29 años</h3>
              <p className="gm-dim">Dueño de una tienda en línea · cliente ficticio representativo</p>
              <ul className="gm-dim gm-small">
                <li>Vende por internet</li><li>Usa hojas de cálculo</li>
                <li>Le cuesta interpretar sus resultados</li><li>Quiere saber qué productos venden más</li>
                <li>Necesita ver sus ingresos por mes</li><li>Quiere decidir con información</li>
              </ul>
              <p className="gm-cs-note" style={{ marginTop: 14 }}>
                En la demo, Alex es dueño de tres negocios con planes distintos (Tostado Nayar, Bruma Velas y Taller Pixel).
                Para él se diseñó la importación de CSV: sube la hoja que ya tiene y en un minuto ve su panel.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ---------- 08 inconsistencias ---------- */}
      <section className="gm-cs-sec">
        <p className="gm-cs-num">08</p>
        <div>
          <h2 className="gm-h2">Lo que se corrigió del brief</h2>
          <p className="gm-dim">Antes de programar se revisó el brief. Estas nueve cosas habrían producido números incorrectos o un producto que no resuelve el problema:</p>
          <ol className="gm-cs-issues">
            {INCONSISTENCIAS.map(([t, d]) => <li key={t}><div><strong>{t}</strong><span>{d}</span></div></li>)}
          </ol>
        </div>
      </section>

      {/* ---------- 09 desarrollo ---------- */}
      <section className="gm-cs-sec">
        <p className="gm-cs-num">09</p>
        <div>
          <h2 className="gm-h2">Desarrollo</h2>
          <p className="gm-dim">
            Next.js 16, React 19 y TypeScript; Recharts para las gráficas y Zod para validar formularios e importaciones. Nada
            en el panel está escrito a mano: cada número sale de sumar registros de ventas.
          </p>

          <h3 className="gm-cs-h3">Reglas de cálculo</h3>
          <dl className="gm-cs-table">
            {REGLAS.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}
          </dl>

          <h3 className="gm-cs-h3">Cómo funciona la demo</h3>
          <ul className="gm-cs-traits">
            <li><strong>Datos generados, no inventados:</strong> una semilla fija crea unos dos años de ventas para cada negocio, con temporadas, fines de semana, Buen Fin, descuentos, cancelaciones y cambios de precio. Todos los visitantes ven los mismos números, y el día de hoy se va llenando hora por hora.</li>
            <li><strong>Lo que tú cambias se guarda en tu navegador:</strong> ventas, productos, miembros y configuración. Nadie más lo ve, y «Restablecer demo» lo borra.</li>
            <li><strong>Aislamiento:</strong> toda consulta exige el negocio de la sesión; no existe una función que devuelva ventas «de todos». Es el equivalente al RLS.</li>
            <li><strong>Permisos dobles:</strong> la interfaz oculta lo que tu rol no puede hacer, y cada función que modifica datos vuelve a revisar la misma matriz. Saltarse un botón no sirve.</li>
            <li><strong>Planes:</strong> Starter consulta 30 días; Professional desbloquea analíticas y CSV; Business, comparación, usuarios y PDF. Puedes cambiar de plan en Configuración y ver qué se abre.</li>
          </ul>

          <h3 className="gm-cs-h3">Planes</h3>
          <div className="gm-table-wrap" style={{ margin: 0, padding: 0 }}>
            <table className="gm-table">
              <thead><tr><th>Plan</th><th className="r">Precio</th><th>Historial</th><th>Analíticas</th><th>Exportación</th><th>Usuarios</th></tr></thead>
              <tbody>
                {PLAN_ORDER.map((id) => {
                  const p = PLANES[id];
                  return (
                    <tr key={id}>
                      <td>{p.name}</td>
                      <td className="num">{p.price ? `$${p.price}` : "A la medida"}</td>
                      <td>{p.historyDays ? `${p.historyDays} días` : "Completo"}</td>
                      <td>{p.analytics ? "Sí" : "—"}</td>
                      <td>{p.export.length ? p.export.join(" y ").toUpperCase() : "—"}</td>
                      <td>{p.users ? "Sí" : "—"}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* ---------- 10 producción ---------- */}
      <section className="gm-cs-sec">
        <p className="gm-cs-num">10</p>
        <div>
          <h2 className="gm-h2">Así quedaría en producción</h2>
          <p className="gm-dim">
            La demo no necesita servidor, pero un cliente real sí. Este es el diseño con Supabase que sustituye al navegador:
            las mismas tablas, las mismas reglas y la seguridad en la base de datos.
          </p>
          <h3 className="gm-cs-h3">Esquema</h3>
          <pre className="gm-code">{SQL_ESQUEMA}</pre>
          <h3 className="gm-cs-h3">Políticas RLS</h3>
          <pre className="gm-code">{SQL_RLS}</pre>
          <h3 className="gm-cs-h3">Agregaciones en el servidor</h3>
          <pre className="gm-code">{SQL_CONSULTA}</pre>
          <p className="gm-cs-note">
            El índice <code>(org_id, sold_at)</code> es el que hace rápido todo el panel: cada indicador filtra por negocio y por
            rango de fechas, y con ese índice PostgreSQL lee solo las filas del periodo.
          </p>
        </div>
      </section>

      {/* ---------- 11 preguntas ---------- */}
      <section className="gm-cs-sec">
        <p className="gm-cs-num">11</p>
        <div>
          <h2 className="gm-h2">Las 8 preguntas del brief</h2>
          <div className="gm-cs-qa">
            {QA.map((x) => (
              <details key={x.q}>
                <summary>{x.q}</summary>
                <div className="ans">{x.a}</div>
              </details>
            ))}
          </div>
        </div>
      </section>

      {/* ---------- 12 orden de trabajo ---------- */}
      <section className="gm-cs-sec">
        <p className="gm-cs-num">12</p>
        <div>
          <h2 className="gm-h2">Orden de trabajo</h2>
          <ul className="gm-cs-done">
            {HECHO.map((t) => <li key={t}>{t}</li>)}
            {FUERA.map((t) => <li key={t} className="is-out">{t}</li>)}
          </ul>
          <div className="gm-actions">
            <Link href={`${BASE}/login`} className="gm-btn gm-btn-pri gm-btn-lg">Entrar a la demo</Link>
            <Link href="/portafolio#contacto" className="gm-btn gm-btn-lg">Quiero algo así para mi negocio</Link>
          </div>
        </div>
      </section>

      <footer className="gm-cs-credits">
        <p>GhostMetrics, sus negocios, personas y ventas son ficticios y se crearon para este portafolio.</p>
      </footer>
    </div>
  );
}
