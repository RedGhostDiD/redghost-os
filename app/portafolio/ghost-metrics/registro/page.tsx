"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { AuthSide, AuthTop } from "../_lib/AuthSide";
import { APP, BASE, PLANES } from "../_lib/data";
import { GMError, register } from "../_lib/store";
import { useSearch } from "../_lib/ui";

const OPCIONES = ["starter", "professional", "business"] as const;

export default function Registro() {
  const router = useRouter();
  const search = useSearch();
  const q = new URLSearchParams(search).get("plan");
  const fromUrl = OPCIONES.find((x) => x === q);
  const [form, setF] = useState({ name: "", email: "", business: "", giro: "", plan: null as (typeof OPCIONES)[number] | null });
  const f = { ...form, plan: form.plan ?? fromUrl ?? "business" };
  const [err, setErr] = useState<Record<string, string>>({});
  const [msg, setMsg] = useState("");

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    try {
      register(f);
      router.push(APP);
    } catch (x) {
      if (x instanceof GMError) { setErr(x.fields ?? {}); setMsg(x.message); } else setMsg("No se pudo crear la cuenta.");
    }
  };
  const field = (k: "name" | "email" | "business" | "giro", label: string, type = "text") => (
    <label className="gm-field">
      <span>{label}</span>
      <input className="gm-input" type={type} value={f[k]} aria-invalid={!!err[k]} onChange={(e) => setF({ ...f, [k]: e.target.value })} />
      {err[k] && <span className="gm-err">{err[k]}</span>}
    </label>
  );

  return (
    <div className="gm-auth">
      <div className="gm-auth-main">
        <AuthTop />
        <form className="gm-auth-box" onSubmit={submit} noValidate>
          <div>
            <h1 className="gm-h2" style={{ fontSize: 32 }}>Crea tu negocio</h1>
            <p className="gm-dim" style={{ marginTop: 8 }}>Empieza con un panel vacío y llénalo con tus ventas. En la demo no se piden contraseñas ni se envían correos.</p>
          </div>
          <div className="gm-form-row">{field("name", "Tu nombre")}{field("email", "Correo", "email")}</div>
          <div className="gm-form-row">{field("business", "Nombre del negocio")}{field("giro", "Giro (opcional)")}</div>
          <fieldset style={{ border: 0, padding: 0, margin: 0, display: "grid", gap: 6 }}>
            <legend className="gm-small gm-dim" style={{ marginBottom: 6 }}>Plan (simulado, sin cobro)</legend>
            <div className="gm-plans-pick">
              {OPCIONES.map((id) => (
                <label key={id}>
                  <input type="radio" name="plan" value={id} checked={f.plan === id} onChange={() => setF({ ...f, plan: id })} />
                  <strong>{PLANES[id].name}</strong>
                  <span className="gm-mono gm-dim">${PLANES[id].price}/mes</span>
                </label>
              ))}
            </div>
          </fieldset>
          {msg && <p className="gm-err" role="alert">{msg}</p>}
          <button className="gm-btn gm-btn-pri gm-btn-lg" type="submit">Crear cuenta y entrar</button>
          <p className="gm-small gm-dim">¿Prefieres ver datos de ejemplo? <Link className="gm-link" href={`${BASE}/login`}>Entra a la demo</Link></p>
        </form>
      </div>
      <AuthSide />
    </div>
  );
}
