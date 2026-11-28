import { BarraMovil, DemoBar, Footer, Header } from "../_lib/Chrome";
import { BASE, NEGOCIO } from "../_lib/data";
import "./sitio.css";

// Local SEO: one Restaurant entity for every public page.
const jsonLd = {
  "@context": "https://schema.org",
  "@type": "Restaurant",
  name: NEGOCIO.nombre,
  slogan: NEGOCIO.eslogan,
  servesCuisine: ["Mariscos", "Mexicana", "Nayarita"],
  telephone: NEGOCIO.telefonoTel,
  priceRange: "$$",
  acceptsReservations: true,
  menu: `${BASE}/menu`,
  image: "/portafolio/mariscos-el-ancla/hero.webp",
  address: {
    "@type": "PostalAddress",
    streetAddress: NEGOCIO.direccion,
    addressLocality: "Tepic",
    addressRegion: "Nayarit",
    postalCode: NEGOCIO.cp,
    addressCountry: "MX",
  },
  openingHours: ["Tu-Th 11:00-18:00", "Fr-Su 10:00-19:00"],
};

export default function SitioLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="ma-site">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <DemoBar />
      <Header />
      <main className="ma-main">{children}</main>
      <Footer />
      <BarraMovil />
    </div>
  );
}
