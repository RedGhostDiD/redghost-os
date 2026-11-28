"use client";

import Link from "next/link";
import { useState } from "react";
import { z } from "zod";
import { fieldErrors } from "../../_lib/schemas";

const Schema = z.object({
  name: z.string().trim().min(2, "Escribe tu nombre").max(60),
  email: z.string().trim().email("Correo no válido"),
  business: z.string().trim().max(60).optional(),
  message: z.string().trim().min(10, "Cuéntanos un poco más (mínimo 10 caracteres)").max(1000, "Máximo 1000 caracteres"),
});

// Demo form: it validates like the real one but sends nothing anywhere.
export default function ContactForm() {
  const [f, setF] = useState({ name: "", email: "", business: "", message: "" });
  const [err, setErr] = useState<Record<string, string>>({});
  const [sent, setSent] = useState(false);
  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const p = Schema.safeParse(f);
    if (!p.success) { setErr(fieldErrors(p.error)); return; }
    setErr({});
    setSent(true);
  };
  if (sent) {
    return (
      <div className="gm-card" role="status" style={{ display: "grid", gap: 12, padding: 28 }}>
        <h2 className="gm-h3">Mensaje validado</h2>
        <p className="gm-dim">Esta es una demo: el mensaje no se envió a ningún lado. En el producto real llegaría al equipo de ventas.</p>
        <Link className="gm-link" href="/portafolio#contacto">¿Quieres un sistema así? Contacta a RedGhost</Link>
      </div>
    );
  }
  return (
    <form className="gm-card gm-form" style={{ padding: 24 }} onSubmit={submit} noValidate>
      <div className="gm-form-row">
        <label className="gm-field"><span>Nombre</span><input className="gm-input" value={f.name} aria-invalid={!!err.name} onChange={(e) => setF({ ...f, name: e.target.value })} />{err.name && <span className="gm-err">{err.name}</span>}</label>
        <label className="gm-field"><span>Correo</span><input className="gm-input" type="email" value={f.email} aria-invalid={!!err.email} onChange={(e) => setF({ ...f, email: e.target.value })} />{err.email && <span className="gm-err">{err.email}</span>}</label>
      </div>
      <label className="gm-field"><span>Negocio (opcional)</span><input className="gm-input" value={f.business} onChange={(e) => setF({ ...f, business: e.target.value })} /></label>
      <label className="gm-field"><span>Mensaje</span><textarea className="gm-textarea" value={f.message} aria-invalid={!!err.message} onChange={(e) => setF({ ...f, message: e.target.value })} />{err.message && <span className="gm-err">{err.message}</span>}</label>
      <button className="gm-btn gm-btn-pri" type="submit" style={{ justifySelf: "start" }}>Enviar mensaje</button>
      <p className="gm-small gm-mute">Formulario de demostración: no se envía ningún dato.</p>
    </form>
  );
}
