import type { Metadata } from "next";
import Image from "next/image";
import { BASE, FOTOS, GALERIA } from "../../_lib/data";
import { Ola } from "../../_lib/Logo";

export const metadata: Metadata = {
  title: "Galería",
  description: "Fotos de los platillos y la palapa de Mariscos El Ancla en Tepic: zarandeado, ceviches, ostiones, cócteles y más.",
  alternates: { canonical: `${BASE}/galeria` },
};

export default function Galeria() {
  const todas = [...GALERIA, FOTOS.sombrillas, FOTOS.camaronesAjo, FOTOS.palapaPlaya, FOTOS.caldo, FOTOS.tacos, FOTOS.camaronesParrilla];
  return (
    <>
      <header className="ma-wrap ma-page-head">
        <p className="ma-label">Galería</p>
        <h1 className="ma-h1">Del comal a la mesa</h1>
        <p className="ma-lead">Platillos, la palapa y el mar de donde viene todo.</p>
        <Ola className="ma-ola-short" />
      </header>
      <section className="ma-wrap" style={{ paddingBottom: "clamp(64px, 9vw, 120px)" }}>
        <div className="ma-mosaic">
          {todas.map((f, i) => (
            <figure key={f.src}>
              <Image src={f.src} alt={f.alt} fill sizes="(max-width: 960px) 50vw, 33vw" priority={i < 3} />
              <figcaption>{f.alt}</figcaption>
            </figure>
          ))}
        </div>
        <p className="ma-credits">
          Fotos de Unsplash:{" "}
          {todas.map((f, i) => (
            <span key={f.src}>
              <a href={`https://unsplash.com/photos/${f.unsplash}`} target="_blank" rel="noopener">{f.autor}</a>
              {i < todas.length - 1 ? ", " : "."}
            </span>
          ))}
        </p>
      </section>
    </>
  );
}
