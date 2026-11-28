import type { Metadata } from "next";
import { MARCA } from "../../_lib/data";
import ContactForm from "./ContactForm";

export const metadata: Metadata = {
  title: "Contacto",
  description: "Habla con el equipo de GhostMetrics sobre planes, Enterprise o integraciones.",
};

export default function Contacto() {
  return (
    <section className="gm-sec">
      <div className="gm-wrap gm-split" style={{ alignItems: "start" }}>
        <div style={{ display: "grid", gap: 18 }}>
          <p className="gm-eyebrow">Contacto</p>
          <h1 className="gm-h1" style={{ fontSize: "clamp(34px, 5vw, 56px)" }}>Hablemos de tu negocio.</h1>
          <p className="gm-lead" style={{ marginTop: 0 }}>¿Tienes más de 10 negocios, necesitas una integración o quieres ayuda para importar tu historial? Escríbenos.</p>
          <dl className="gm-cs-table" style={{ gridTemplateColumns: "1fr" }}>
            <div><dt>Correo</dt><dd>{MARCA.correo}</dd></div>
            <div><dt>Oficina</dt><dd>{MARCA.ciudad}, México</dd></div>
            <div><dt>Horario</dt><dd>Lunes a viernes, 9:00 a 18:00 (hora del Pacífico)</dd></div>
          </dl>
        </div>
        <ContactForm />
      </div>
    </section>
  );
}
