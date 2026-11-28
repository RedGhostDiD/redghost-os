import { DemoBar, Footer, Header } from "../_lib/Chrome";

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "SoftwareApplication",
  name: "GhostMetrics",
  applicationCategory: "BusinessApplication",
  operatingSystem: "Web",
  description: "Plataforma de análisis de ventas e ingresos para pequeños y medianos negocios.",
  offers: { "@type": "AggregateOffer", priceCurrency: "MXN", lowPrice: "199", highPrice: "999" },
};

export default function SitioLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <DemoBar />
      <Header />
      <main className="gm-main">{children}</main>
      <Footer />
    </>
  );
}
