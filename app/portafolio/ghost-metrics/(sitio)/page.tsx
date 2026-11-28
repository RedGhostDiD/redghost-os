import Link from "next/link";
import { BASE } from "../_lib/data";
import { IcAnalytics, IcArrowR, IcBolt, IcDb, IcOverview, IcPlay, IcProducts, IcReports, IcShield } from "../_lib/icons";
import Preview, { HeroPreview } from "../_lib/Preview";
import PriceCards from "../_lib/PriceCards";

const PILARES = [
  { Icon: IcBolt, tone: "green", t: "Análisis en tiempo real", d: "Cada venta que registras actualiza los indicadores al momento." },
  { Icon: IcDb, tone: "cyan", t: "Información centralizada", d: "Ventas, productos, equipo y reportes en un mismo lugar." },
  { Icon: IcShield, tone: "green", t: "Decisiones inteligentes", d: "Compara periodos y detecta qué está funcionando y qué no." },
];

const CARACTERISTICAS = [
  { n: "01", Icon: IcAnalytics, tone: "green", t: "Inteligencia comercial", d: "Identifica tendencias y oportunidades en tus ventas: qué día, a qué hora, por qué canal y con qué productos vendes más." },
  { n: "02", Icon: IcOverview, tone: "cyan", t: "Control de rendimiento", d: "Consulta los indicadores más importantes de tu negocio: ingresos, pedidos, unidades y ticket promedio contra el periodo anterior." },
  { n: "03", Icon: IcReports, tone: "purple", t: "Reportes inteligentes", d: "Genera informes en CSV o PDF para comprender tus resultados o mandárselos a tu contador, calculados al momento." },
  { n: "04", Icon: IcProducts, tone: "red", t: "Información centralizada", d: "Mantén tus operaciones y estadísticas en un mismo lugar: importa tu hoja de cálculo y el panel se llena solo." },
];

export default function Inicio() {
  return (
    <>
      <section className="gm-hero">
        <div className="gm-wrap gm-hero-grid">
          <div className="gm-hero-in">
            <h1 className="gm-h1">Tus datos.<br /><span className="gm-grad">Tus decisiones.</span></h1>
            <p className="gm-lead">
              Transforma la información de tu negocio en conocimiento que te permita tomar mejores decisiones.
            </p>
            <div className="gm-actions">
              <Link href={`${BASE}/login`} className="gm-btn gm-btn-pri gm-btn-lg">Explorar plataforma <IcArrowR className="gm-lock" /></Link>
              <Link href={`${BASE}/caracteristicas`} className="gm-btn gm-btn-out gm-btn-lg">Conocer características</Link>
            </div>
          </div>
          <HeroPreview />
        </div>
        <div className="gm-wrap">
          <ul className="gm-pillars">
            {PILARES.map(({ Icon, tone, t, d }) => (
              <li key={t} title={d}>
                <Icon className={`gm-pillar-ic ${tone}`} />
                <strong>{t}</strong>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="gm-sec">
        <div className="gm-wrap">
          <div className="gm-sec-head is-center">
            <p className="gm-eyebrow">Características</p>
            <h2 className="gm-h2">Herramientas poderosas para tu negocio</h2>
          </div>
          <div className="gm-grid-4">
            {CARACTERISTICAS.map(({ n, Icon, tone, t, d }) => (
              <article key={t} className="gm-feature">
                <Icon className={`gm-feature-ic ${tone}`} />
                <h3 className="gm-h3">{n}. {t}</h3>
                <p>{d}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="gm-sec">
        <div className="gm-wrap gm-demo">
          <div className="gm-hero-shot">
            <div className="gm-hero-shot-bar" aria-hidden="true"><i /><i /><i /></div>
            <Preview />
          </div>
          <div className="gm-demo-txt">
            <h2 className="gm-h2 gm-grad">Todo tu negocio.<br />Una sola perspectiva.</h2>
            <p className="gm-lead">
              Visualiza ingresos, ventas, productos y rendimiento desde una plataforma diseñada para simplificar el análisis empresarial.
            </p>
            <Link href={`${BASE}/login`} className="gm-btn gm-btn-out">Ver demostración <IcPlay className="gm-lock" /></Link>
          </div>
        </div>
      </section>

      <section className="gm-sec">
        <div className="gm-wrap">
          <div className="gm-sec-head is-center">
            <p className="gm-eyebrow">Planes y precios</p>
            <h2 className="gm-h2">Elige el plan ideal para tu negocio</h2>
            <p className="gm-lead">Precios mensuales en MXN, más IVA. Cambia de plan cuando quieras. <span className="gm-mute">(Precios ficticios de la demo.)</span></p>
          </div>
          <PriceCards />
          <p className="gm-small gm-mute" style={{ marginTop: 22, textAlign: "center" }}>
            <Link className="gm-link" href={`${BASE}/precios`}>Comparar todos los planes</Link>
          </p>
        </div>
      </section>
    </>
  );
}
