import type { Metadata } from "next";
import Link from "next/link";
import { Carta } from "../../_lib/Carta";
import { BASE, CATEGORIAS } from "../../_lib/data";
import { Ola } from "../../_lib/Logo";

export const metadata: Metadata = {
  title: "Menú",
  description: "Carta de Mariscos El Ancla en Tepic: ceviches, aguachiles, cócteles, torres, pescado zarandeado, caldos, tacos gobernador y bebidas. Precios con IVA incluido.",
  alternates: { canonical: `${BASE}/menu` },
};

export default function Menu() {
  return (
    <>
      <header className="ma-wrap ma-page-head">
        <p className="ma-label">Menú</p>
        <h1 className="ma-h1">La carta</h1>
        <p className="ma-lead">Todo se prepara al momento. Si algo se acabó en el día, aquí aparece como agotado.</p>
        <Ola className="ma-ola-short" />
      </header>
      <div className="ma-wrap">
        <nav className="ma-menu-tabs" aria-label="Categorías del menú">
          {CATEGORIAS.map((c) => <a key={c.id} href={`#${c.id}`}>{c.nombre}</a>)}
        </nav>
      </div>
      <section className="ma-wrap" style={{ paddingBottom: "clamp(64px, 9vw, 120px)" }}>
        <Carta />
        <p className="ma-center-cta">
          <Link href={`${BASE}/reservaciones`} className="ma-btn ma-btn-main">Reservar mesa</Link>
        </p>
      </section>
    </>
  );
}
