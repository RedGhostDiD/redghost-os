import type { Metadata, Viewport } from "next";
import { Inter, JetBrains_Mono, Space_Grotesk } from "next/font/google";
import "./ghost-metrics.css";

// GhostMetrics — fictional SaaS client (portfolio project RG-006): product
// site, simulated multi-business analytics app and case study.
const title = Space_Grotesk({ variable: "--gm-font-title", subsets: ["latin"], weight: ["500", "600", "700"] });
const text = Inter({ variable: "--gm-font-text", subsets: ["latin"], weight: ["400", "500", "600"] });
const mono = JetBrains_Mono({ variable: "--gm-font-mono", subsets: ["latin"], weight: ["400", "500"] });

const description =
  "Plataforma de análisis para pequeños y medianos negocios: ingresos, ventas, productos y reportes en un solo panel. Tus datos. Tus decisiones.";

export const metadata: Metadata = {
  title: { default: "GhostMetrics — Analítica para tu negocio", template: "%s · GhostMetrics" },
  description,
  openGraph: { title: "GhostMetrics — Tus datos. Tus decisiones.", description, type: "website", locale: "es_MX", siteName: "GhostMetrics" },
  twitter: { card: "summary_large_image", title: "GhostMetrics", description },
};

export const viewport: Viewport = { themeColor: "#090B0F" };

export default function GhostMetricsLayout({ children }: { children: React.ReactNode }) {
  return <div className={`gm ${title.variable} ${text.variable} ${mono.variable}`}>{children}</div>;
}
