"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { BASE, PLAN_LIST, entero, pesos, pub, telefonoBonito, type Reglas } from "../../_lib/data";
import { PageHead, SemanaEditor, Toggle, usePanel } from "../../_lib/Panel";
import { cambiarPlan, guardarNegocio, resetDemo } from "../../_lib/store";
import { Field, IcAlert, IcCheck, IcGlobe, IcLock, Modal, useAction, useToast } from "../../_lib/ui";

const ANTICIPACION = [[0, "Sin mínimo"], [30, "30 minutos"], [60, "1 hora"], [120, "2 horas"], [240, "4 horas"], [1440, "1 día"]] as const;

export default function Configuracion() {
  const { org, can } = usePanel();
  const run = useAction();
  const toast = useToast();
  const router = useRouter();
  const ajustes = can("settings.write");
  const [datos, setDatos] = useState({ nombre: org.nombre, descripcion: org.descripcion, telefono: telefonoBonito(org.telefono), direccion: org.direccion });
  const [reglas, setReglas] = useState<Reglas>(org.reglas);
  const [horario, setHorario] = useState(org.horario);
  const [errs, setErrs] = useState<Record<string, string>>({});
  const [reiniciar, setReiniciar] = useState(false);
  const url = typeof window === "undefined" ? pub(org.slug) : `${window.location.origin}${pub(org.slug)}`;
  const num = (k: keyof Reglas) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => setReglas({ ...reglas, [k]: Number(e.target.value) });

  return (
    <section className="gbx-page">
      <PageHead title="Configuración" sub={org.nombre} />

      <div className="gbx-inner">
        <div className="gbx-inner-h"><h2>Tu página de reservas</h2></div>
        <div className="gb-actions">
          <code className="gbx-mono" style={{ padding: "10px 14px", borderRadius: 10, background: "var(--x-well)", overflowWrap: "anywhere" }}>{url}</code>
          <button type="button" className="gb-btn gb-btn-sm gb-btn-out" onClick={() => navigator.clipboard?.writeText(url).then(() => toast("Enlace copiado."), () => toast("No se pudo copiar.", "bad"))}>Copiar enlace</button>
          <a className="gb-btn gb-btn-sm gb-btn-ghost" href={pub(org.slug)} target="_blank" rel="noopener noreferrer"><IcGlobe /> Abrir</a>
        </div>
        <p className="gb-small gb-mute">Ponlo en tu Instagram, Google Maps y WhatsApp Business. Tus clientes reservan sin descargar nada.</p>
      </div>

      {!ajustes && <div className="gbx-note is-info"><IcLock /><span>Tu rol puede cambiar el plan, pero no los datos ni las reglas del negocio.</span></div>}

      {ajustes && (
        <div className="gbx-grid-2 is-even">
          <form className="gbx-inner gb-form" noValidate onSubmit={async (e) => {
            e.preventDefault();
            const r = await run(() => guardarNegocio(datos), "Datos guardados.");
            setErrs(r.ok ? {} : r.fields ?? {});
          }}>
            <div className="gbx-inner-h"><h2>Datos del negocio</h2></div>
            <Field label="Nombre" error={errs.nombre}><input className="gb-input" value={datos.nombre} onChange={(e) => setDatos({ ...datos, nombre: e.target.value })} aria-invalid={!!errs.nombre} /></Field>
            <Field label="Descripción corta"><textarea className="gb-textarea" maxLength={200} value={datos.descripcion} onChange={(e) => setDatos({ ...datos, descripcion: e.target.value })} /></Field>
            <div className="gb-form-2">
              <Field label="Teléfono" error={errs.telefono}><input className="gb-input" type="tel" value={datos.telefono} onChange={(e) => setDatos({ ...datos, telefono: e.target.value })} aria-invalid={!!errs.telefono} /></Field>
              <Field label="Dirección"><input className="gb-input" value={datos.direccion} onChange={(e) => setDatos({ ...datos, direccion: e.target.value })} /></Field>
            </div>
            <div className="gb-actions"><button className="gb-btn gb-btn-pri">Guardar datos</button></div>
          </form>

          <form className="gbx-inner gb-form" noValidate onSubmit={(e) => { e.preventDefault(); run(() => guardarNegocio({ reglas }), "Reglas guardadas."); }}>
            <div className="gbx-inner-h"><h2>Reglas de reservación</h2></div>
            <div className="gb-form-2">
              <Field label="Horarios cada" hint="Cada cuánto se ofrece un horario.">
                <select className="gb-select" value={reglas.paso} onChange={num("paso")}>{[10, 15, 20, 30, 60].map((m) => <option key={m} value={m}>{m} minutos</option>)}</select>
              </Field>
              <Field label="Reservar con al menos" hint="Evita citas de último minuto.">
                <select className="gb-select" value={reglas.anticipacion} onChange={num("anticipacion")}>{ANTICIPACION.map(([v, t]) => <option key={v} value={v}>{t}</option>)}</select>
              </Field>
            </div>
            <div className="gb-form-2">
              <Field label="Hasta cuántos días antes"><input className="gb-input" type="number" min={1} max={365} value={reglas.diasMax} onChange={num("diasMax")} /></Field>
              <Field label="Cancelación gratis hasta (horas antes)"><input className="gb-input" type="number" min={0} max={72} value={reglas.cancelarHoras} onChange={num("cancelarHoras")} /></Field>
            </div>
            {org.modo === "capacity" && <Field label="Máximo de personas por reservación en línea"><input className="gb-input" type="number" min={1} max={30} value={reglas.maxPersonas} onChange={num("maxPersonas")} /></Field>}
            <label className="gb-field" style={{ display: "flex", alignItems: "center", gap: 12 }}>
              <Toggle on={reglas.confirmacion === "auto"} onChange={(v) => setReglas({ ...reglas, confirmacion: v ? "auto" : "manual" })} label="Confirmar automáticamente" />
              <span>{reglas.confirmacion === "auto" ? "Las reservaciones se confirman solas" : "Tú apruebas cada solicitud antes de confirmarla"}</span>
            </label>
            <div className="gb-actions"><button className="gb-btn gb-btn-pri">Guardar reglas</button></div>
          </form>
        </div>
      )}

      {ajustes && (
        <form className="gbx-inner gb-form" onSubmit={(e) => { e.preventDefault(); run(() => guardarNegocio({ horario }), "Horario guardado."); }}>
          <div className="gbx-inner-h"><h2>Horario del negocio</h2><span className="gb-small gb-mute">Ninguna reservación cae fuera de este horario, aunque el equipo tenga otro.</span></div>
          <SemanaEditor horario={horario} onHorario={setHorario} />
          <div className="gb-actions"><button className="gb-btn gb-btn-pri">Guardar horario</button></div>
        </form>
      )}

      <div className="gbx-inner" id="plan">
        <div className="gbx-inner-h"><h2>Plan</h2><span className="gb-small gb-mute">Simulado: no se cobra nada.</span></div>
        <div className="gbx-cards">
          {PLAN_LIST.map((p) => {
            const actual = p.id === org.plan;
            return (
              <div key={p.id} className={`gbx-plan ${actual ? "is-on" : ""}`}>
                <b>{p.nombre}</b>
                <strong>{p.precio === null ? "A la medida" : <>{pesos(p.precio)}<span className="gb-small gb-mute"> /mes</span></>}</strong>
                <ul>
                  <li>{p.empleados === null ? "Equipo a la medida" : `Hasta ${entero(p.empleados)} ${p.empleados === 1 ? "empleado" : "empleados"}`}</li>
                  <li>{p.reservasMes === null ? "Reservaciones ilimitadas" : `${entero(p.reservasMes)} reservaciones al mes`}</li>
                  <li>{p.id === "business" || p.id === "enterprise" ? "Modo por mesas" : "Citas por empleado"}</li>
                </ul>
                {actual ? <span className="gb-badge is-cyan" style={{ justifySelf: "start" }}><IcCheck /> Tu plan</span>
                  : p.precio === null ? <a className="gb-btn gb-btn-sm gb-btn-ghost" href={`${BASE}/contacto`}>Hablar con ventas</a>
                  : can("billing.write") && <button type="button" className="gb-btn gb-btn-sm gb-btn-out" onClick={() => run(() => cambiarPlan(p.id), `Ahora tienes el plan ${p.nombre}.`)}>Cambiar a {p.nombre}</button>}
              </div>
            );
          })}
        </div>
      </div>

      <div className="gbx-inner">
        <div className="gbx-inner-h"><h2>Demo</h2></div>
        <p className="gb-dim gb-small">Todo lo que cambiaste se guarda solo en este navegador. Restablecer borra tus reservaciones de prueba, cambios y negocios creados, y regresa los datos de ejemplo.</p>
        <div className="gb-actions"><button type="button" className="gb-btn gb-btn-danger" onClick={() => setReiniciar(true)}>Restablecer la demo</button></div>
      </div>

      <Modal open={reiniciar} onClose={() => setReiniciar(false)} title="¿Restablecer la demo?">
        <div style={{ display: "grid", gap: 16 }}>
          <div className="gbx-note"><IcAlert /><span>Se borran todos tus cambios de este navegador. No se puede deshacer.</span></div>
          <div className="gb-actions">
            <button type="button" className="gb-btn gb-btn-danger" onClick={() => { resetDemo(); setReiniciar(false); toast("Listo: la demo volvió a sus datos de ejemplo."); router.refresh(); }}>Sí, restablecer</button>
            <button type="button" className="gb-btn gb-btn-ghost" onClick={() => setReiniciar(false)}>Cancelar</button>
          </div>
        </div>
      </Modal>
    </section>
  );
}
