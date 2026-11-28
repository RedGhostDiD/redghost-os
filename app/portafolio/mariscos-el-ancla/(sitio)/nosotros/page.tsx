import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Aparece } from "../../_lib/Chrome";
import { BASE, FOTOS, NEGOCIO } from "../../_lib/data";
import { Ola } from "../../_lib/Logo";

export const metadata: Metadata = {
  title: "Nosotros",
  description: `Mariscos El Ancla es un restaurante familiar en Tepic desde ${NEGOCIO.fundado}: pescado fresco de San Blas, recetas de la casa y trato de siempre.`,
  alternates: { canonical: `${BASE}/nosotros` },
};

const VALORES = [
  { t: "Fresco o nada", d: "Compramos lo del día. Si el mar no dio ostión, el ostión aparece como agotado." },
  { t: "Para toda la familia", d: "Sillas para bebé, platillos sin picante para los niños y mesas grandes para la tanda del domingo." },
  { t: "Precio claro", d: "El precio de la carta es el que pagas: con IVA incluido y sin cargos sorpresa en la cuenta." },
];

const FAMILIA = [
  { n: "Don Jesús «Chuy» Ramos", r: "Fundador. Todavía elige el pescado." },
  { n: "Lupita Ramos", r: "Cocina. Las salsas son suyas." },
  { n: "Iván Ramos", r: "Salón y reservaciones." },
];

export default function Nosotros() {
  const anios = new Date().getFullYear() - NEGOCIO.fundado;
  return (
    <>
      <header className="ma-wrap ma-page-head">
        <p className="ma-label">Nosotros</p>
        <h1 className="ma-h1">Una familia, <em className="ma-accent">una palapa</em></h1>
        <p className="ma-lead">{anios} años sirviendo mariscos en Tepic con las mismas recetas.</p>
        <Ola className="ma-ola-short" />
      </header>

      <section className="ma-wrap ma-story" style={{ paddingBottom: "clamp(64px, 9vw, 120px)" }}>
        <Aparece className="ma-story-imgs">
          <Image src={FOTOS.palapaCerro.src} alt={FOTOS.palapaCerro.alt} width={800} height={600} sizes="(max-width: 960px) 90vw, 46vw" priority />
          <Image src={FOTOS.panga.src} alt={FOTOS.panga.alt} width={500} height={400} sizes="(max-width: 960px) 40vw, 22vw" />
        </Aparece>
        <div>
          <p className="ma-lead">Todo empezó en {NEGOCIO.fundado} con un comal, una hielera y el ceviche de Don Chuy afuera de su casa.</p>
          <p style={{ marginTop: 14 }}>
            Su compadre traía el pescado de San Blas los domingos y la gente hacía fila hasta la esquina. Con lo que se juntó ese primer año se levantó una palapa de doce mesas. Hoy son {NEGOCIO.capacidad} lugares entre salón y terraza, y la camioneta sigue saliendo a la costa a las cinco de la mañana.
          </p>
          <p style={{ marginTop: 14 }}>Cocina la segunda generación. Cambiaron las mesas y llegó la terminal para tarjeta; el adobo del zarandeado sigue igual.</p>
          <div className="ma-familia">
            {FAMILIA.map((f) => (
              <div key={f.n}><b>{f.n}</b><span>{f.r}</span></div>
            ))}
          </div>
        </div>
      </section>

      <section className="ma-section ma-section-navy">
        <div className="ma-wrap">
          <div className="ma-head"><div><p className="ma-label">Lo que cuidamos</p><h2 className="ma-h2">Tres reglas de la casa</h2></div></div>
          <div className="ma-valores">
            {VALORES.map((v) => (
              <Aparece key={v.t}><h3 className="ma-h3">{v.t}</h3><p>{v.d}</p></Aparece>
            ))}
          </div>
          <p style={{ marginTop: 40 }}><Link href={`${BASE}/reservaciones`} className="ma-btn ma-btn-main">Reservar mesa</Link></p>
        </div>
      </section>
    </>
  );
}
