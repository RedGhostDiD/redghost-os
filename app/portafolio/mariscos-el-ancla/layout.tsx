import type { Metadata, Viewport } from "next";
import { Bitter, Caveat, DM_Serif_Display, Inter, Montserrat } from "next/font/google";
import "./ancla.css";

// Mariscos El Ancla — fictional client (portfolio project RG-008): public site
// with an editable menu and reservations, a reception/menu admin and a case study.
const title = DM_Serif_Display({ variable: "--ma-font-title", subsets: ["latin"], weight: "400", style: ["normal", "italic"] });
const sub = Montserrat({ variable: "--ma-font-sub", subsets: ["latin"], weight: ["500", "600", "700"] });
// Public site: a sturdy slab serif for headings and a handwritten script for asides.
const slab = Bitter({ variable: "--ma-font-slab", subsets: ["latin"], weight: ["600", "700", "800"], style: ["normal", "italic"] });
const script = Caveat({ variable: "--ma-font-script", subsets: ["latin"], weight: ["500", "700"] });
const text = Inter({ variable: "--ma-font-text", subsets: ["latin"], weight: ["400", "500", "600"] });

const description =
  "Restaurante de mariscos en Tepic, Nayarit: pescado zarandeado a la leña, aguachiles, ceviches y torres. Consulta el menú y reserva tu mesa en línea.";

export const metadata: Metadata = {
  title: { default: "Mariscos El Ancla — Mariscos en Tepic", template: "%s · Mariscos El Ancla" },
  description,
  keywords: ["mariscos Tepic", "pescado zarandeado Tepic", "aguachile Tepic", "restaurante de mariscos Nayarit", "reservar mesa Tepic"],
  openGraph: {
    title: "Mariscos El Ancla — Del mar a tu mesa.",
    description,
    type: "website",
    locale: "es_MX",
    siteName: "Mariscos El Ancla",
    images: ["/portafolio/mariscos-el-ancla/hero.webp"],
  },
  twitter: { card: "summary_large_image", title: "Mariscos El Ancla", description },
};

export const viewport: Viewport = { themeColor: "#0E2A3A" };

export default function AnclaLayout({ children }: { children: React.ReactNode }) {
  return <div className={`ma ${title.variable} ${sub.variable} ${text.variable} ${slab.variable} ${script.variable}`}>{children}</div>;
}
