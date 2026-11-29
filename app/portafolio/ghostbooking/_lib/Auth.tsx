"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { APP, BASE, iniciales, ROLES, type Sector } from "./data";
import { DEMO_MEMBERS, DEMO_ORGS, DEMO_USERS } from "./seed";
import { login, loginEmail, registrar } from "./store";
import { Field, IcArrowR, IcCheck, IcChat, IcShield, useAction, useToast } from "./ui";

const negocio = (id: string) => DEMO_ORGS.find((o) => o.id === id)!.nombre.replace(" Barber Club", "").replace("Consultorio ", "");

export function Entrar() {
  const router = useRouter();
  const run = useAction();
  const [email, setEmail] = useState("");
  const [err, setErr] = useState<string>();
  const entrar = (id: string) => { login(id); router.push(APP); };
  return (
    <div className="gb-auth">
      <div className="gb-auth-box">
        <div>
          <p className="gb-eyebrow">Panel de negocio</p>
          <h1 className="gb-h2">Entra a tu negocio</h1>
          <p className="gb-lead">Esta demo no pide contraseña. Elige un usuario de prueba: cada rol ve el panel de forma distinta.</p>
        </div>
        <div className="gb-card">
          <div className="gb-users">
            {DEMO_USERS.map((u) => {
              const ms = DEMO_MEMBERS.filter((m) => m.userId === u.id);
              return (
                <button key={u.id} type="button" className="gb-user" onClick={() => entrar(u.id)}>
                  <span className="gb-av">{iniciales(u.nombre)}</span>
                  <span>
                    <b>{u.nombre}</b>
                    <small>{ms.map((m) => `${ROLES[m.role].nombre} · ${negocio(m.orgId)}`).join("  ·  ")}</small>
                    <small className="gb-mute">{u.descripcion}</small>
                  </span>
                  <IcArrowR />
                </button>
              );
            })}
          </div>
          <div className="gb-or">o con el correo de una cuenta que creaste</div>
          <form className="gb-form" onSubmit={async (e) => {
            e.preventDefault();
            const r = await run(() => loginEmail(email));
            if (r.ok) router.push(APP); else setErr(r.fields?.email);
          }}>
            <Field label="Correo" error={err}>
              <input className="gb-input" type="email" autoComplete="email" value={email} onChange={(e) => { setEmail(e.target.value); setErr(undefined); }} aria-invalid={!!err} required />
            </Field>
            <button className="gb-btn gb-btn-out">Entrar</button>
          </form>
        </div>
        <p className="gb-dim gb-small">¿Todavía no tienes cuenta? <Link className="gb-cyan" href={`${BASE}/registro`}>Crea tu negocio gratis</Link></p>
      </div>
    </div>
  );
}

const SECTORES: { id: Sector; nombre: string; modo: string }[] = [
  { id: "barberia", nombre: "Barbería o estética", modo: "Citas por empleado" },
  { id: "consultorio", nombre: "Consultorio o clínica", modo: "Citas por especialista" },
  { id: "restaurante", nombre: "Restaurante", modo: "Reservas por mesa" },
  { id: "otro", nombre: "Otro negocio con citas", modo: "Citas por empleado" },
];

export function Registro() {
  const router = useRouter();
  const run = useAction();
  const [f, setF] = useState({ nombre: "", email: "", negocio: "", sector: "barberia" as Sector });
  const [errs, setErrs] = useState<Record<string, string>>({});
  const set = (k: keyof typeof f) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => { setF({ ...f, [k]: e.target.value }); setErrs({ ...errs, [k]: "" }); };
  return (
    <div className="gb-auth">
      <div className="gb-auth-box">
        <div>
          <p className="gb-eyebrow">14 días gratis · sin tarjeta</p>
          <h1 className="gb-h2">Crea tu negocio</h1>
          <p className="gb-lead">En un minuto tienes tu panel y tu página pública de reservas. Después ajustas servicios, horarios y equipo.</p>
        </div>
        <form className="gb-card gb-form" noValidate onSubmit={async (e) => {
          e.preventDefault();
          const r = await run(() => registrar(f), "Tu negocio está listo.");
          if (r.ok) router.push(APP); else setErrs(r.fields ?? {});
        }}>
          <div className="gb-form-2">
            <Field label="Tu nombre" error={errs.nombre}><input className="gb-input" autoComplete="name" value={f.nombre} onChange={set("nombre")} aria-invalid={!!errs.nombre} /></Field>
            <Field label="Correo" error={errs.email}><input className="gb-input" type="email" autoComplete="email" value={f.email} onChange={set("email")} aria-invalid={!!errs.email} /></Field>
          </div>
          <Field label="Nombre del negocio" error={errs.negocio}><input className="gb-input" autoComplete="organization" value={f.negocio} onChange={set("negocio")} aria-invalid={!!errs.negocio} /></Field>
          <Field label="Tipo de negocio" hint={SECTORES.find((s) => s.id === f.sector)!.modo}>
            <select className="gb-select" value={f.sector} onChange={set("sector")}>
              {SECTORES.map((s) => <option key={s.id} value={s.id}>{s.nombre}</option>)}
            </select>
          </Field>
          <div className="gb-note"><IcShield /><span>Es una demo: la cuenta se guarda solo en este navegador y no te enviamos correos.</span></div>
          <button className="gb-btn gb-btn-pri gb-btn-lg">Crear mi negocio <IcArrowR /></button>
        </form>
        <p className="gb-dim gb-small">¿Ya tienes cuenta? <Link className="gb-cyan" href={`${BASE}/entrar`}>Entra aquí</Link></p>
      </div>
    </div>
  );
}

export function Contacto({ whatsapp }: { whatsapp: string }) {
  const toast = useToast();
  const [f, setF] = useState({ nombre: "", negocio: "", telefono: "", mensaje: "" });
  const [errs, setErrs] = useState<Record<string, string>>({});
  const [enviado, setEnviado] = useState(false);
  const set = (k: keyof typeof f) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => { setF({ ...f, [k]: e.target.value }); setErrs({ ...errs, [k]: "" }); };
  if (enviado) {
    return (
      <div className="gb-card" style={{ display: "grid", gap: 12 }}>
        <div className="gb-card-ic is-green"><IcCheck /></div>
        <h2 className="gb-h3">Gracias, {f.nombre.split(" ")[0]}</h2>
        <p>En un producto real, ventas te llamaría hoy mismo. Como esta es una demo, el mensaje no se envió a ningún lado.</p>
        <a className="gb-btn gb-btn-out" href={whatsapp} target="_blank" rel="noopener noreferrer"><IcChat /> ¿Quieres un sistema así? Escríbele a RedGhost</a>
      </div>
    );
  }
  return (
    <form className="gb-card gb-form" noValidate onSubmit={(e) => {
      e.preventDefault();
      const x: Record<string, string> = {};
      if (f.nombre.trim().length < 3) x.nombre = "Escribe tu nombre.";
      if (f.telefono.replace(/\D/g, "").length < 10) x.telefono = "Escribe un teléfono de 10 dígitos.";
      if (f.mensaje.trim().length < 10) x.mensaje = "Cuéntanos un poco más.";
      setErrs(x);
      if (Object.keys(x).length) { toast("Revisa los datos marcados.", "bad"); return; }
      setEnviado(true);
    }}>
      <div className="gb-form-2">
        <Field label="Nombre" error={errs.nombre}><input className="gb-input" autoComplete="name" value={f.nombre} onChange={set("nombre")} aria-invalid={!!errs.nombre} /></Field>
        <Field label="Teléfono" error={errs.telefono}><input className="gb-input" type="tel" inputMode="tel" autoComplete="tel" value={f.telefono} onChange={set("telefono")} aria-invalid={!!errs.telefono} /></Field>
      </div>
      <Field label="Negocio (opcional)"><input className="gb-input" autoComplete="organization" value={f.negocio} onChange={set("negocio")} /></Field>
      <Field label="¿Qué necesitas?" error={errs.mensaje}><textarea className="gb-textarea" value={f.mensaje} onChange={set("mensaje")} aria-invalid={!!errs.mensaje} /></Field>
      <button className="gb-btn gb-btn-pri">Enviar mensaje</button>
    </form>
  );
}
