import type { Metadata, Viewport } from "next";
import { Inter, JetBrains_Mono, Space_Grotesk } from "next/font/google";
import "./ghostbooking.css";

// GhostBooking — fictional SaaS (portfolio project RG-009): product site,
// public booking pages per business, simulated multi-business panel and case study.
const title = Space_Grotesk({ variable: "--gb-font-title", subsets: ["latin"], weight: ["500", "600", "700"] });
const text = Inter({ variable: "--gb-font-text", subsets: ["latin"], weight: ["400", "500", "600"] });
const mono = JetBrains_Mono({ variable: "--gb-font-mono", subsets: ["latin"], weight: ["400", "500"] });

const description =
  "Reservaciones en línea para barberías, restaurantes, consultorios y cualquier negocio con agenda: sin horarios duplicados, con recepción y reportes. Tu tiempo, bajo control.";

export const metadata: Metadata = {
  title: { default: "GhostBooking — Reservaciones en línea para tu negocio", template: "%s · GhostBooking" },
  description,
  openGraph: { title: "GhostBooking — Tu tiempo, bajo control.", description, type: "website", locale: "es_MX", siteName: "GhostBooking" },
  twitter: { card: "summary_large_image", title: "GhostBooking", description },
};

export const viewport: Viewport = { themeColor: "#0B0D0F" };

export default function GhostBookingLayout({ children }: { children: React.ReactNode }) {
  return <div className={`gb ${title.variable} ${text.variable} ${mono.variable}`}>{children}</div>;
}
