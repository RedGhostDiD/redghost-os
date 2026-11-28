import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Especiales } from "../../_lib/Carta";
import { Aparece } from "../../_lib/Chrome";
import { BASE, FOTOS } from "../../_lib/data";
import { Ola } from "../../_lib/Logo";

export const metadata: Metadata = {
  title: "Especialidades",
  description: "Pescado zarandeado a la leña, torre de mariscos y cóctel de camarón: las especialidades de Mariscos El Ancla en Tepic, Nayarit.",
  alternates: { canonical: `${BASE}/especialidades` },
};

const PASOS = [
  { t: "El pescado llega en la mañana", d: "Pargo o huachinango de San Blas, entero y en hielo. Lo que no se vende ese día no se sirve al siguiente." },
  { t: "Se abre en mariposa", d: "Le quitamos el espinazo para que se cueza parejo y lo untamos con adobo de chiles secos, ajo y mayonesa." },
  { t: "A la zaranda, sobre leña", d: "La zaranda es la parrilla doble que le da nombre. Se voltea a mano unos 25 minutos, hasta que la piel truena." },
  { t: "A la mesa con todo", d: "Tortillas calientes, cebolla morada, pepino, salsa de la casa y limones. Se come con la mano." },
];

export default function Especialidades() {
  return (
    <>
      <header className="ma-wrap ma-page-head">
        <p className="ma-label">Especialidades</p>
        <h1 className="ma-h1">Lo que nos hizo <em className="ma-accent">famosos</em></h1>
        <p className="ma-lead">Los platillos que se piden en casi todas las mesas. Los precios y la disponibilidad son los de hoy.</p>
        <Ola className="ma-ola-short" />
      </header>
      <section className="ma-wrap" style={{ paddingBottom: "clamp(56px, 8vw, 104px)" }}>
        <Especiales detalle />
      </section>

      <section className="ma-section ma-section-sand">
        <div className="ma-wrap ma-story">
          <Aparece className="ma-story-imgs">
            <Image src={FOTOS.zarandeado.src} alt={FOTOS.zarandeado.alt} width={800} height={600} sizes="(max-width: 960px) 90vw, 46vw" />
            <Image src={FOTOS.hero.src} alt={FOTOS.hero.alt} width={500} height={400} sizes="(max-width: 960px) 40vw, 22vw" />
          </Aparece>
          <Aparece>
            <p className="ma-label">El zarandeado, paso a paso</p>
            <h2 className="ma-h2">La receta de la costa de Nayarit</h2>
            <ol className="ma-pasos">
              {PASOS.map((p, i) => (
                <li key={p.t}>
                  <span>{i + 1}</span>
                  <div><h3>{p.t}</h3><p>{p.d}</p></div>
                </li>
              ))}
            </ol>
            <p style={{ marginTop: 24 }}><Link href={`${BASE}/menu`} className="ma-link">Ver la carta completa</Link></p>
          </Aparece>
        </div>
      </section>
    </>
  );
}
