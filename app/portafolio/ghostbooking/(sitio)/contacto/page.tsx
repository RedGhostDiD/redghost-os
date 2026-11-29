import type { Metadata } from "next";
import { whatsappLink } from "@/lib/portafolio";
import { Contacto } from "../../_lib/Auth";
import { IcChat, IcClock, IcPin } from "../../_lib/ui";

export const metadata: Metadata = { title: "Contacto", description: "Habla con ventas de GhostBooking: planes para cadenas, sucursales e integraciones." };

export default function Page() {
  const wa = whatsappLink("Hola RedGhost, vi la demo de GhostBooking y quiero cotizar un sistema de reservaciones.");
  return (
    <section className="gb-hero">
      <div className="gb-wrap gb-hero-in">
        <div>
          <p className="gb-eyebrow">Contacto</p>
          <h1 className="gb-h1">Hablemos de tu agenda</h1>
          <p className="gb-lead">Para cadenas, varias sucursales o si necesitas conectar GhostBooking con otro sistema.</p>
          <ul className="gb-ticks">
            <li><IcPin /> Tepic, Nayarit</li>
            <li><IcClock /> Lunes a viernes, 9:00 a 18:00</li>
            <li><IcChat /> <a className="gb-cyan" href={wa} target="_blank" rel="noopener noreferrer">¿Te gustó la demo? Escríbele a quien la hizo</a></li>
          </ul>
        </div>
        <Contacto whatsapp={wa} />
      </div>
    </section>
  );
}
