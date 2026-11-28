"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { APP, BASE, PLAN_ORDER, PLANES, ROLES, ZONAS } from "../../_lib/data";
import { IcShield } from "../../_lib/icons";
import { useApp } from "../../_lib/Shell";
import { logout, resetDemo, setPlan, updateOrg, useGM } from "../../_lib/store";
import { Field, PRESET_PREF, PRESETS, useAction, useToast } from "../../_lib/ui";

const SECCIONES = [
  ["negocio", "Negocio"],
  ["region", "Región"],
  ["vista", "Visualización"],
  ["seguridad", "Seguridad"],
  ["miembros", "Miembros"],
  ["plan", "Plan"],
] as const;

export default function Configuracion() {
  const { user, org, role, can, plan } = useApp();
  const { members } = useGM();
  const router = useRouter();
  const run = useAction();
  const toast = useToast();
  const [f, setF] = useState({ name: org.name, giro: org.giro, tz: org.tz });
  const [err, setErr] = useState<Record<string, string>>({});
  const [period, setPeriod] = useState(() => localStorage.getItem(PRESET_PREF) ?? "30d");
  const edit = can("settings.edit");
  const dirty = f.name !== org.name || f.giro !== org.giro || f.tz !== org.tz;

  const save = (e: React.FormEvent) => {
    e.preventDefault();
    const r = run(() => updateOrg(f), "Datos del negocio guardados.");
    setErr(r.ok ? {} : r.fields ?? {});
  };
  const saveBtn = edit && <div className="gm-actions"><button className="gm-btn gm-btn-pri" type="submit" disabled={!dirty}>Guardar cambios</button></div>;

  return (
    <>
      <div className="gm-page-head"><div><h1>Configuración</h1><p>Preferencias y datos de {org.name}.</p></div></div>
      <nav className="gm-settings-nav" aria-label="Secciones">
        {SECCIONES.map(([id, label]) => <a key={id} href={`#${id}`}>{label}</a>)}
      </nav>
      <div className="gm-settings">
        <section className="gm-card" id="negocio">
          <div className="gm-card-head"><div><h2>Información del negocio</h2><p>{edit ? "Visible para todos los miembros." : `Tu rol (${ROLES[role].name}) solo puede consultarla.`}</p></div></div>
          <form className="gm-form" onSubmit={save} noValidate>
            <div className="gm-form-row">
              <Field label="Nombre" error={err.name}><input className="gm-input" value={f.name} disabled={!edit} aria-invalid={!!err.name} onChange={(e) => setF({ ...f, name: e.target.value })} /></Field>
              <Field label="Giro" error={err.giro}><input className="gm-input" value={f.giro} disabled={!edit} onChange={(e) => setF({ ...f, giro: e.target.value })} /></Field>
            </div>
            {saveBtn}
          </form>
        </section>

        <section className="gm-card" id="region">
          <div className="gm-card-head"><div><h2>Preferencias regionales</h2><p>Moneda, formato y zona horaria del negocio.</p></div></div>
          <form className="gm-form" onSubmit={save} noValidate>
            <div className="gm-form-row">
              <Field label="Moneda">
                <select className="gm-select" value="MXN" disabled><option value="MXN">Peso mexicano (MXN)</option></select>
              </Field>
              <Field label="Formato">
                <select className="gm-select" value="es-MX" disabled><option value="es-MX">Español (México) · $1,234.50</option></select>
              </Field>
            </div>
            <Field label="Zona horaria">
              <select className="gm-select" value={f.tz} disabled={!edit} onChange={(e) => setF({ ...f, tz: e.target.value })}>
                {ZONAS.map((z) => <option key={z.id} value={z.id}>{z.name}</option>)}
              </select>
            </Field>
            <p className="gm-small gm-mute">
              La zona horaria decide a qué día pertenece cada venta. Una venta a las 11 de la noche en Tepic es del mismo día para tu negocio,
              aunque en UTC ya sea el día siguiente. Si la cambias, los reportes se reagrupan. Los importes se muestran sin IVA.
            </p>
            {saveBtn}
          </form>
        </section>

        <section className="gm-card" id="vista">
          <div className="gm-card-head"><div><h2>Preferencias de visualización</h2><p>Solo cambian cómo ves el panel en este navegador.</p></div></div>
          <div className="gm-pref-row">
            <div><strong>Periodo predeterminado</strong><p>El que aparece al entrar al panel.</p></div>
            <select className="gm-select" aria-label="Periodo predeterminado" value={period}
              onChange={(e) => { localStorage.setItem(PRESET_PREF, e.target.value); setPeriod(e.target.value); toast("Listo: se aplicará la próxima vez que entres al panel."); }}>
              {PRESETS.map((x) => <option key={x.id} value={x.id}>{x.label}</option>)}
            </select>
          </div>
          <div className="gm-pref-row">
            <div><strong>Tema</strong><p>GhostMetrics está diseñado para leerse en oscuro.</p></div>
            <select className="gm-select" aria-label="Tema" value="dark" disabled><option value="dark">Oscuro</option></select>
          </div>
        </section>

        <section className="gm-card" id="seguridad">
          <div className="gm-card-head"><div><h2>Seguridad</h2><p>Tu sesión y la protección de los datos.</p></div><IcShield className="gm-lock" /></div>
          <div className="gm-pref-row">
            <div><strong>Sesión actual</strong><p>{user.email} · este navegador</p></div>
            <button className="gm-btn gm-btn-sm" onClick={() => { logout(); router.push(`${BASE}/login`); }}>Cerrar sesión</button>
          </div>
          <div className="gm-pref-row">
            <div><strong>Verificación en dos pasos</strong><p>En la demo no hay contraseñas. En producción se activaría con una app de autenticación.</p></div>
            <span className="gm-badge plain">No disponible en la demo</span>
          </div>
          <ul className="gm-check gm-small" style={{ marginTop: 12 }}>
            <li>Cada negocio solo puede leer y modificar sus propios registros.</li>
            <li>Tu rol se comprueba en cada acción, no solo al mostrar botones.</li>
            <li>En esta demo todo vive en tu navegador: nadie más ve tus cambios.</li>
          </ul>
        </section>

        <section className="gm-card" id="miembros">
          <div className="gm-card-head"><div><h2>Administración de miembros</h2><p>{members.length} {members.length === 1 ? "persona tiene" : "personas tienen"} acceso a {org.name}.</p></div></div>
          {plan.users ? (
            <Link className="gm-btn" href={`${APP}/usuarios`}>Administrar usuarios y roles</Link>
          ) : (
            <p className="gm-small gm-mute">La gestión de usuarios está disponible desde el plan Business.</p>
          )}
        </section>

        <section className="gm-card" id="plan">
          <div className="gm-card-head"><div><h2>Plan (simulado)</h2><p>Sin pagos reales: cambia de plan para ver qué se habilita o se bloquea.</p></div></div>
          <div className="gm-plan-grid">
            {PLAN_ORDER.map((id) => {
              const pl = PLANES[id];
              return (
                <button key={id} type="button" className="gm-plan-opt" aria-pressed={org.plan === id} disabled={!can("org.plan")}
                  onClick={() => org.plan !== id && run(() => setPlan(id), `Plan ${pl.name} activado en la demo.`)}>
                  <strong>{pl.name}</strong>
                  <span className="gm-mono gm-dim">{pl.price ? `$${pl.price}/mes` : "Personalizado"}</span>
                </button>
              );
            })}
          </div>
          {!can("org.plan") && <p className="gm-small gm-mute" style={{ marginTop: 10 }}>Solo el Owner puede cambiar el plan.</p>}
          <ul className="gm-check" style={{ marginTop: 16 }}>{PLANES[org.plan].features.map((x) => <li key={x}>{x}</li>)}</ul>
        </section>

        <section className="gm-card">
          <div className="gm-card-head"><div><h2>Restablecer la demo</h2><p>Borra las ventas, productos, usuarios y ajustes que agregaste en este navegador.</p></div></div>
          <button className="gm-btn gm-btn-danger" onClick={() => { if (confirm("¿Restablecer la demo? Esto no se puede deshacer.")) resetDemo(); }}>Restablecer datos de la demo</button>
        </section>
      </div>
    </>
  );
}
