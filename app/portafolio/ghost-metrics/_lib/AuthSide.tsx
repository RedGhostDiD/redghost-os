import Link from "next/link";
import { BASE } from "./data";
import { Lockup } from "./logos";

export function AuthTop() {
  return (
    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 12 }}>
      <Link href={BASE} aria-label="GhostMetrics — inicio"><Lockup /></Link>
      <Link href={BASE} className="gm-small gm-dim">← Volver al sitio</Link>
    </div>
  );
}

export function AuthSide() {
  return (
    <aside className="gm-auth-side">
      <p className="gm-eyebrow">Cómo está hecha esta demo</p>
      <h2 className="gm-h2" style={{ fontSize: 30 }}>Datos simulados, cálculos reales.</h2>
      <ul className="gm-check">
        <li>Cada venta es un registro: los indicadores se calculan con ellos, nada está escrito a mano.</li>
        <li>Tres negocios con planes distintos, aislados entre sí.</li>
        <li>Cuatro roles: cambia de persona para ver qué puede hacer cada una.</li>
        <li>Lo que agregues se guarda solo en tu navegador.</li>
      </ul>
      <Link href={`${BASE}/caso`} className="gm-link">Leer el caso de estudio →</Link>
    </aside>
  );
}
