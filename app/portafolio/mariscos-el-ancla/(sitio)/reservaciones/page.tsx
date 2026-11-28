import type { Metadata } from "next";
import { BASE } from "../../_lib/data";
import { Ola } from "../../_lib/Logo";
import Reservar, { type Prellenado } from "../../_lib/Reservar";

export const metadata: Metadata = {
  title: "Reservaciones",
  description: "Reserva tu mesa en Mariscos El Ancla, Tepic. Elige día, hora y número de personas; te confirmamos por WhatsApp.",
  alternates: { canonical: `${BASE}/reservaciones` },
};

type Params = Promise<Record<string, string | string[] | undefined>>;

// The home page's quick bar links here with ?fecha=&hora=&personas= (the phone goes
// through sessionStorage so it never lands in a URL). Anything
// malformed is dropped and the form simply starts empty.
function leer(q: Record<string, string | string[] | undefined>): Prellenado {
  const v = (k: string) => (typeof q[k] === "string" ? (q[k] as string) : "");
  const out: Prellenado = {};
  if (/^\d{4}-\d{2}-\d{2}$/.test(v("fecha"))) out.fecha = v("fecha");
  const h = Number(v("hora"));
  if (v("hora") && Number.isInteger(h) && h >= 0 && h < 24 * 60) out.hora = h;
  const p = Number(v("personas"));
  if (Number.isInteger(p) && p >= 1 && p <= 12 /* MAX_PERSONAS in the store */) out.personas = p;
  return out;
}

export default async function Reservaciones({ searchParams }: { searchParams: Params }) {
  const inicial = leer(await searchParams);
  return (
    <>
      <header className="ma-wrap ma-page-head">
        <p className="ma-label">Reservaciones</p>
        <h1 className="ma-h1">Aparta tu mesa</h1>
        <p className="ma-lead">Toma un minuto. Te confirmamos por WhatsApp.</p>
        <Ola className="ma-ola-short" />
      </header>
      <section id="reservar" className="ma-wrap" style={{ paddingBottom: "clamp(64px, 9vw, 120px)" }}>
        <Reservar inicial={inicial} />
      </section>
    </>
  );
}
