import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { AbiertoAhora } from "../_lib/Carta";
import { Aparece } from "../_lib/Chrome";
import { BASE, FOTOS, NEGOCIO } from "../_lib/data";
import { AnclaDeco, Cuerda, Timon } from "../_lib/Logo";
import { GaleriaCarrusel, HeroCarrusel, ListaEspecial, MenuPestanas, ReservaRapida } from "../_lib/Portada";

export const metadata: Metadata = { alternates: { canonical: BASE } };

const IcMenu = () => (
  <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M7 3v8M5 3v5a2 2 0 0 0 4 0V3M7 11v10M17 3c-2 0-3 2.5-3 6s1 4 3 4v8M17 3v18" />
  </svg>
);
const Sig = () => (
  <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6" /></svg>
);

export default function Inicio() {
  return (
    <>
      <HeroCarrusel>
        <p className="ma-kicker">Mariscos en Tepic · desde {NEGOCIO.fundado}</p>
        <h1 className="ma-hero2-title">
          Del mar <span>a tu mesa.</span>
        </h1>
        <p className="ma-hero2-sub">
          Pescado zarandeado a la leña, aguachiles que pican de verdad y ceviches curtidos al momento, con el sabor fresco del Pacífico.
        </p>
        <div className="ma-hero2-cta">
          <Link href={`${BASE}/menu`} className="ma-btn ma-btn-crema"><IcMenu /> Ver menú <Sig /></Link>
          <Link href={`${BASE}/reservaciones`} className="ma-btn ma-btn-outline">Reservar mesa</Link>
        </div>
        <p className="ma-hero-facts"><AbiertoAhora /></p>
      </HeroCarrusel>

      {/* menu */}
      <section className="ma-papel ma-bloque">
        <AnclaDeco className="ma-deco ma-deco-ancla" />
        <Cuerda className="ma-deco ma-deco-cuerda-der" />
        <div className="ma-wrap">
          <Aparece className="ma-titulo">
            <h2>Nuestro Menú</h2>
            <p>Platillos frescos, preparados con pasión</p>
          </Aparece>
          <MenuPestanas />
          <p className="ma-centro"><Link href={`${BASE}/menu`} className="ma-btn ma-btn-dark">Ver menú completo <Sig /></Link></p>
        </div>
      </section>

      {/* specialties */}
      <section className="ma-banda">
        <div className="ma-wrap ma-esp-banda">
          <Aparece>
            <p className="ma-kicker ma-kicker-sm">Nuestras</p>
            <h2 className="ma-banda-h">Especialidades</h2>
            <p className="ma-banda-sub">Platillos que nos hacen únicos</p>
            <Link href={`${BASE}/especialidades`} className="ma-btn ma-btn-crema">Conoce más <Sig /></Link>
          </Aparece>
          <div className="ma-esp-plato">
            <Image src={FOTOS.camaronesPlato.src} alt={FOTOS.camaronesPlato.alt} fill sizes="(max-width: 900px) 70vw, 34vw" />
          </div>
          <ListaEspecial />
        </div>
      </section>

      {/* about */}
      <section className="ma-papel ma-bloque">
        <div className="ma-wrap ma-sobre">
          <Aparece>
            <h2 className="ma-titulo-izq">Sobre Nosotros</h2>
            <p>
              Mariscos El Ancla nace del amor por el mar y la buena comida. Don Chuy Ramos empezó vendiendo ceviche afuera de su casa con el
              pescado que le traían de San Blas; en {NEGOCIO.fundado} pusimos la primera palapa.
            </p>
            <p>Hoy somos un restaurante familiar en Tepic donde la frescura y el sabor se encuentran en cada platillo.</p>
            <p className="ma-script">¡Bienvenidos a nuestra casa!</p>
            <Link href={`${BASE}/nosotros`} className="ma-link">Conoce a la familia</Link>
          </Aparece>
          <div className="ma-sobre-foto">
            <Image src={FOTOS.terrazaNoche.src} alt={FOTOS.terrazaNoche.alt} fill sizes="(max-width: 900px) 92vw, 52vw" />
          </div>
        </div>
      </section>

      {/* gallery */}
      <section className="ma-banda ma-banda-gal">
        <div className="ma-wrap">
          <div className="ma-titulo ma-titulo-claro">
            <h2>Galería</h2>
            <p>Un vistazo a nuestra experiencia</p>
          </div>
          <GaleriaCarrusel />
        </div>
      </section>

      {/* booking */}
      <section className="ma-papel ma-bloque ma-res-bloque" id="reservar">
        <Timon className="ma-deco ma-deco-timon" />
        <div className="ma-wrap ma-res-home">
          <div>
            <h2 className="ma-titulo-izq">Reservaciones</h2>
            <p>Reserva tu mesa y disfruta de una experiencia inolvidable en Mariscos El Ancla. Te confirmamos por WhatsApp.</p>
          </div>
          <ReservaRapida />
          <div className="ma-esperamos">
            <p className="ma-script">¡Te esperamos!</p>
            <Cuerda className="ma-esperamos-cuerda" />
          </div>
        </div>
      </section>
    </>
  );
}
