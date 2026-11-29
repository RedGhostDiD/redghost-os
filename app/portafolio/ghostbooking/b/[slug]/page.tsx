import type { Metadata } from "next";
import { Reservar } from "../../_lib/Reservar";
import { DEMO_ORGS } from "../../_lib/seed";

// Demo businesses are prerendered; businesses created in the browser render on demand.
export function generateStaticParams() {
  return DEMO_ORGS.map((o) => ({ slug: o.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const org = DEMO_ORGS.find((o) => o.slug === slug);
  if (!org) return { title: "Reservar", robots: { index: false } };
  return {
    title: { absolute: `Reservar en ${org.nombre} · GhostBooking` },
    description: `${org.descripcion} Reserva en línea, sin llamadas y con confirmación al instante.`,
    openGraph: { title: `Reservar en ${org.nombre}`, description: org.descripcion, images: org.tema.foto ? [org.tema.foto] : undefined },
  };
}

export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  return <Reservar slug={slug} />;
}
