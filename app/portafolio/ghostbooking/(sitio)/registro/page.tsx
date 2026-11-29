import type { Metadata } from "next";
import { Registro } from "../../_lib/Auth";

export const metadata: Metadata = { title: "Crea tu negocio", description: "Prueba GhostBooking 14 días gratis, sin tarjeta." };

export default function Page() {
  return <Registro />;
}
