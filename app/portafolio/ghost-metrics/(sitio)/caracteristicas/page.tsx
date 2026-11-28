import type { Metadata } from "next";
import Link from "next/link";
import { BASE } from "../../_lib/data";
import { IcAnalytics, IcDb, IcOverview, IcProducts, IcReports, IcSales, IcSettings, IcUsers } from "../../_lib/icons";

export const metadata: Metadata = {
  title: "Características",
  description: "Panel general, analíticas, ventas, productos, reportes CSV y PDF, usuarios con roles y datos aislados por negocio.",
};

const SECCIONES = [
  { Icon: IcOverview, t: "Resumen", d: "Lo más importante primero: ingresos, pedidos, unidades y ticket promedio del periodo, con alertas de ventas pendientes y cancelaciones.", items: ["Comparación contra el periodo anterior", "Productos más vendidos", "Distribución por canal", "Actividad reciente"] },
  { Icon: IcAnalytics, t: "Analíticas", d: "Tendencias por día, semana o mes para ver hacia dónde va tu negocio.", items: ["Cuatro indicadores intercambiables", "Ingresos por categoría", "Mapa de horarios de compra", "Periodo contra periodo"] },
  { Icon: IcSales, t: "Ventas", d: "Todas tus transacciones en un solo lugar, con filtros y ordenamiento.", items: ["Búsqueda por folio o producto", "Filtros por estado y canal", "Registro manual de ventas", "Importación desde CSV"] },
  { Icon: IcProducts, t: "Productos", d: "Qué se vende, cuánto deja y cómo cambia.", items: ["Unidades e ingresos por producto", "Participación de cada categoría", "Precios históricos protegidos", "Activar y desactivar productos"] },
  { Icon: IcReports, t: "Reportes", d: "Informes listos para tu contador o tu socio.", items: ["Ventas detalladas", "Por producto y por categoría", "Resumen diario", "CSV y PDF"] },
  { Icon: IcUsers, t: "Usuarios y permisos", d: "Trabaja en equipo sin compartir contraseñas.", items: ["Roles Owner, Admin, Analyst y Viewer", "Permisos comprobados en cada acción", "Siempre al menos un Owner", "Invitaciones por correo"] },
  { Icon: IcSettings, t: "Configuración", d: "Tu negocio, a tu manera.", items: ["Zona horaria por negocio", "Datos del negocio", "Plan y límites", "Varios negocios en una cuenta"] },
  { Icon: IcDb, t: "Cálculos confiables", d: "Las cifras se calculan con tus registros, siempre con las mismas reglas.", items: ["Montos en centavos, sin errores de redondeo", "Solo las ventas pagadas cuentan", "Descuentos repartidos con exactitud", "Precio guardado al momento de vender"] },
];

export default function Caracteristicas() {
  return (
    <>
      <section className="gm-sec">
        <div className="gm-wrap">
          <div className="gm-sec-head">
            <p className="gm-eyebrow">Características</p>
            <h1 className="gm-h1" style={{ fontSize: "clamp(34px, 5vw, 56px)" }}>Cada pantalla tiene una función.</h1>
            <p className="gm-lead">GhostMetrics prioriza los datos sobre la decoración: lo que necesitas ver todos los días está arriba; los reportes y ajustes, a un clic.</p>
          </div>
          <div className="gm-grid-2">
            {SECCIONES.map(({ Icon, t, d, items }) => (
              <article key={t} className="gm-feature" style={{ display: "grid", gap: 14 }}>
                <div className="gm-feature-ico" style={{ marginBottom: 0 }}><Icon /></div>
                <div><h2 className="gm-h3">{t}</h2><p>{d}</p></div>
                <ul className="gm-check gm-small">{items.map((x) => <li key={x}>{x}</li>)}</ul>
              </article>
            ))}
          </div>
        </div>
      </section>
      <section className="gm-sec">
        <div className="gm-wrap gm-cta">
          <h2 className="gm-h2">Pruébalo con un negocio de ejemplo.</h2>
          <div className="gm-actions" style={{ justifyContent: "center" }}>
            <Link href={`${BASE}/login`} className="gm-btn gm-btn-pri gm-btn-lg">Probar la demo</Link>
            <Link href={`${BASE}/precios`} className="gm-btn gm-btn-lg">Ver planes</Link>
          </div>
        </div>
      </section>
    </>
  );
}
