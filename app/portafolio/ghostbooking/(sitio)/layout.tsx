import { DemoBar, Footer, Header } from "../_lib/Chrome";
import { ToastProvider } from "../_lib/ui";

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "SoftwareApplication",
  name: "GhostBooking",
  applicationCategory: "BusinessApplication",
  operatingSystem: "Web",
  description: "Sistema de reservaciones en línea para negocios con agenda: barberías, restaurantes y consultorios.",
  offers: { "@type": "AggregateOffer", priceCurrency: "MXN", lowPrice: "149", highPrice: "699" },
};

export default function SitioLayout({ children }: { children: React.ReactNode }) {
  return (
    <ToastProvider>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <DemoBar />
      <Header />
      <main className="gb-main">{children}</main>
      <Footer />
    </ToastProvider>
  );
}
