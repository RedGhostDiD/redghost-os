"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { AuthSide, AuthTop } from "../_lib/AuthSide";
import { APP, BASE, ROLES } from "../_lib/data";
import { DEMO_USERS } from "../_lib/seed";
import { GMError, login, orgsOf, useGM, userByEmail } from "../_lib/store";
import { initials } from "../_lib/ui";

const DESC: Record<string, string> = {
  "u-alex": "Owner de 3 negocios, cada uno con un plan distinto. Puede hacer todo.",
  "u-mariana": "Administra ventas, productos y al equipo de Tostado Nayar.",
  "u-luis": "Consulta analíticas y genera reportes. No modifica datos.",
  "u-sofia": "Solo consulta el resumen, las ventas y los productos.",
};

export default function Login() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [err, setErr] = useState("");
  const gm = useGM(); // client snapshot: roles can change in this browser

  const enter = (userId: string) => {
    try { login(userId); router.push(APP); }
    catch (e) { setErr(e instanceof GMError ? e.message : "No se pudo entrar."); }
  };
  const byEmail = (e: React.FormEvent) => {
    e.preventDefault();
    const u = userByEmail(email);
    if (!u) { setErr("No hay una cuenta con ese correo en este navegador. Crea una o entra con una persona de la demo."); return; }
    enter(u.id);
  };

  return (
    <div className="gm-auth">
      <div className="gm-auth-main">
        <AuthTop />
        <div className="gm-auth-box">
          <div>
            <h1 className="gm-h2" style={{ fontSize: 32 }}>Entra a la demo</h1>
            <p className="gm-dim" style={{ marginTop: 8 }}>Elige con quién entrar. En la demo no se piden contraseñas.</p>
          </div>
          <div className="gm-people">
            {DEMO_USERS.map((u) => {
              const list = gm.ready ? orgsOf(u.id) : [];
              const role = list.find((x) => x.org.id === "org-tostado")?.role ?? list[0]?.role;
              return (
                <button key={u.id} type="button" className="gm-person" onClick={() => enter(u.id)}>
                  <span className="gm-avatar">{initials(u.name)}</span>
                  <span><strong>{u.name}</strong><small>{DESC[u.id]}</small></span>
                  {role && <span className="gm-badge role">{ROLES[role].name}</span>}
                </button>
              );
            })}
          </div>
          <form onSubmit={byEmail} className="gm-form" noValidate>
            <label className="gm-field">
              <span>¿Creaste una cuenta en la demo? Entra con tu correo</span>
              <span style={{ display: "flex", gap: 8 }}>
                <input className="gm-input" type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="tu@correo.com" />
                <button className="gm-btn" type="submit">Entrar</button>
              </span>
            </label>
            {err && <p className="gm-err" role="alert">{err}</p>}
          </form>
          <p className="gm-small gm-dim">¿Quieres empezar de cero? <Link className="gm-link" href={`${BASE}/registro`}>Crea tu negocio</Link></p>
        </div>
      </div>
      <AuthSide />
    </div>
  );
}
