import type { Metadata } from "next";

export const metadata: Metadata = { title: "Reporte", robots: { index: false, follow: false } };

export default function ReporteLayout({ children }: { children: React.ReactNode }) {
  return children;
}
