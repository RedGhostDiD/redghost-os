import type { Metadata } from "next";
import Link from "next/link";
import { Horario } from "../../_lib/Carta";
import { BASE, NEGOCIO, mapsLink, waLink } from "../../_lib/data";
import { Ola } from "../../_lib/Logo";

export const metadata: Metadata = {
  title: "Ubicación y contacto",
  description: `Mariscos El Ancla: ${NEGOCIO.direccion}, ${NEGOCIO.ciudad}. Horario, teléfono, WhatsApp y cómo llegar.`,
  alternates: { canonical: `${BASE}/contacto` },
};

export default function Contacto() {
  return (
    <>
      <header className="ma-wrap ma-page-head">
        <p className="ma-label">Ubicación y contacto</p>
        <h1 className="ma-h1">Ven a vernos</h1>
        <Ola className="ma-ola-short" />
      </header>
      <section className="ma-wrap ma-visit" style={{ paddingBottom: "clamp(64px, 9vw, 120px)" }}>
        <div className="ma-visit-info">
          <div>
            <p className="ma-label">Dirección</p>
            <p className="ma-big">{NEGOCIO.direccion}<br />{NEGOCIO.ciudad}, C.P. {NEGOCIO.cp}</p>
            <p className="ma-soft" style={{ marginTop: 8 }}>Estacionamiento propio para 20 carros, con entrada por la lateral.</p>
          </div>
          <div>
            <p className="ma-label">Horario</p>
            <Horario />
          </div>
          <div>
            <p className="ma-label">Teléfono y redes</p>
            <p className="ma-big"><a href={`tel:${NEGOCIO.telefonoTel}`}>{NEGOCIO.telefono}</a><br />@{NEGOCIO.instagram}</p>
          </div>
          <div className="ma-actions">
            <a href={mapsLink} target="_blank" rel="noopener" className="ma-btn ma-btn-main">Cómo llegar</a>
            <a href={waLink("Hola, El Ancla. Tengo una pregunta.")} target="_blank" rel="noopener" className="ma-btn ma-btn-ghost">WhatsApp</a>
            <Link href={`${BASE}/reservaciones`} className="ma-btn ma-btn-ghost">Reservar mesa</Link>
          </div>
        </div>
        <div className="ma-map">
          <iframe
            title="Ubicación de Mariscos El Ancla en el mapa"
            src={`https://www.google.com/maps?q=${encodeURIComponent(NEGOCIO.mapa)}&output=embed`}
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
          />
        </div>
      </section>
    </>
  );
}
