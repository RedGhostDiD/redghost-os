import type { Metadata } from "next";
import Link from "next/link";
import { BASE } from "../../_lib/data";

export const metadata: Metadata = {
  title: "Términos y privacidad",
  description: "Cómo funciona la demo de GhostMetrics y qué pasa con los datos que capturas.",
};

const PUNTOS: [string, string][] = [
  ["Es un producto ficticio", "GhostMetrics es un proyecto de portafolio. No hay planes que se cobren, ni contratos, ni un servicio en producción."],
  ["Tus datos se quedan en tu navegador", "Las ventas, productos, usuarios y ajustes que captures en la demo se guardan solo en el almacenamiento local de tu navegador. No se envían a ningún servidor."],
  ["No pedimos contraseñas", "Para entrar a la demo eliges una persona de ejemplo o escribes un correo. No hay contraseñas que proteger porque no hay cuentas reales."],
  ["Puedes borrarlo todo", "En Configuración → Restablecer la demo se eliminan todos tus cambios. También se borran si limpias los datos del sitio en tu navegador."],
  ["En un producto real", "Cada negocio tendría sus datos aislados en la base de datos, con permisos por rol comprobados en el servidor, cifrado en tránsito y un aviso de privacidad conforme a la LFPDPPP."],
];

export default function Terminos() {
  return (
    <section className="gm-sec">
      <div className="gm-wrap" style={{ maxWidth: 820 }}>
        <div className="gm-sec-head">
          <p className="gm-eyebrow">Legal</p>
          <h1 className="gm-h2">Términos y privacidad</h1>
          <p className="gm-lead">Lo que necesitas saber antes de usar la demo.</p>
        </div>
        <ol className="gm-steps">
          {PUNTOS.map(([t, d]) => (
            <li key={t}><div><strong>{t}</strong><p>{d}</p></div></li>
          ))}
        </ol>
        <p className="gm-small gm-mute" style={{ marginTop: 24 }}>
          ¿Dudas? Escríbenos desde <Link className="gm-link" href={`${BASE}/contacto`}>Contacto</Link>.
        </p>
      </div>
    </section>
  );
}
