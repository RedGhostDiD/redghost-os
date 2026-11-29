"use client";

// GhostBooking — business panel shell and the pieces every panel page shares:
// sidebar + top bar, the booking detail and new-booking modals, and the
// weekly schedule editor. Pages only render inside <Shell>, after the
// session and the business dataset exist.
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { createContext, useContext, useEffect, useMemo, useState } from "react";
import {
  APP, BASE, DIAS, ESTADOS, ORIGENES, PLANES, ROLES, TRANSICIONES, duracion, iniciales, pub, telefonoBonito,
  type Estado, type Permiso, type Reserva,
} from "./data";
import { capital, diaLargo, fechaHora, fechaLarga, hora, minutosATexto, textoAMinutos } from "./fechas";
import { diaLocal, pared, type Semanal } from "./motor";
import {
  cambiarEstado, crearReserva, horarios, llegadaSinCita, logout, moverReserva, switchOrg, useGB,
  type Dataset, type GB,
} from "./store";
import {
  EstadoBadge, Field, IcBell, IcCalendar, IcChevL, IcDoor, IcGlobe, IcHome, IcList, IcLogout, IcMenu, IcScissors,
  IcSearch, IcSettings, IcUser, IcUsers, Lockup, Modal, useAction,
} from "./ui";

export type { Semanal };

/* ---------------------------------------------------------------- context */

export interface Preset { dia?: string; min?: number; recursoId?: string }
interface PanelCtx { abrir: (id: string) => void; nueva: (p?: Preset) => void; sinCita: () => void }
const Ctx = createContext<PanelCtx>({ abrir: () => {}, nueva: () => {}, sinCita: () => {} });
export const usePanelUI = () => useContext(Ctx);

/** Inside <Shell> the session, business and dataset always exist. */
export function usePanel() {
  const gb = useGB();
  return gb as GB & Required<Pick<GB, "org" | "data" | "role" | "user">>;
}

/* ---------------------------------------------------------------- lookups */

export function useNombres(ds: Dataset) {
  return useMemo(() => {
    const cli = new Map(ds.clientes.map((c) => [c.id, c]));
    const srv = new Map(ds.servicios.map((s) => [s.id, s]));
    const rec = new Map<string, string>([...ds.empleados.map((e) => [e.id, e.nombre] as const), ...ds.mesas.map((m) => [m.id, m.nombre] as const)]);
    return {
      cliente: (r: Reserva) => cli.get(r.clienteId),
      nombre: (r: Reserva) => cli.get(r.clienteId)?.nombre ?? "Cliente",
      servicio: (r: Reserva) => srv.get(r.servicioId)?.nombre ?? "Servicio",
      recurso: (r: Reserva) => rec.get(r.empleadoId ?? r.mesaId ?? "") ?? "—",
      ingreso: (r: Reserva) => (ds.org.modo === "capacity" ? r.personas * (ds.org.ticketPersona ?? 0) : srv.get(r.servicioId)?.precio ?? 0),
    };
  }, [ds]);
}
export const diaDe = (r: Reserva, tz: string) => diaLocal(r.desde, tz);
export const minDe = (ms: number, tz: string) => { const p = pared(ms, tz); return p.h * 60 + p.mi; };
/** A booking that still counts (not cancelled, not a no-show, not expired). */
export const cuenta = (e: Estado) => e !== "cancelled" && e !== "no_show" && e !== "expired";

export const ACCION: Partial<Record<Estado, string>> = {
  confirmed: "Confirmar", checked_in: "Llegó", in_service: "Empezar atención", completed: "Terminar", cancelled: "Cancelar", no_show: "No llegó",
};
/** Transitions this role may press right now (the store checks again). */
export function acciones(r: Reserva, ahora: number, can: (p: Permiso) => boolean): Estado[] {
  if (!can("reservations.status")) return [];
  return TRANSICIONES[r.estado].filter((e) =>
    e !== "expired" && (!(e === "checked_in" || e === "no_show") || can("attendance.write")) && !(e === "no_show" && ahora < r.desde));
}

/* ---------------------------------------------------------------- small UI */

export function PageHead({ title, sub, children }: { title: string; sub?: React.ReactNode; children?: React.ReactNode }) {
  return (
    <header className="gbx-head">
      <div>
        <h1>{title}</h1>
        {sub && <p>{sub}</p>}
      </div>
      {children && <div className="gbx-head-r">{children}</div>}
    </header>
  );
}
export function Toggle({ on, onChange, label }: { on: boolean; onChange: (v: boolean) => void; label: string }) {
  return <button type="button" role="switch" aria-checked={on} aria-label={label} className="gbx-toggle" onClick={() => onChange(!on)}><i /></button>;
}
export const TONO: Record<string, string> = { green: "var(--gb-green)", orange: "var(--gb-orange)", red: "var(--gb-red)", cyan: "var(--gb-cyan)", gray: "var(--gb-mute)" };
export function Leyenda() {
  const xs: [string, string][] = [["Confirmada", "green"], ["Pendiente", "orange"], ["En el local", "cyan"], ["Cancelada / no llegó", "red"], ["Terminada", "gray"]];
  return <div className="gbx-legend">{xs.map(([n, t]) => <span key={n}><i style={{ background: TONO[t] }} />{n}</span>)}</div>;
}

/* ---------------------------------------------------------------- weekly schedule editor */

const ORDEN = [1, 2, 3, 4, 5, 6, 0];
export function SemanaEditor({ horario, onHorario, descansos, onDescansos }: {
  horario: Semanal[]; onHorario: (v: Semanal[]) => void; descansos?: Semanal[]; onDescansos?: (v: Semanal[]) => void;
}) {
  const conDescanso = !!onDescansos;
  const set = (lista: Semanal[], dia: number, v: Partial<Semanal> | null, base: Semanal) => {
    const resto = lista.filter((x) => x.dia !== dia);
    return v === null ? resto : [...resto, { ...base, ...v, dia }].sort((a, b) => ((a.dia + 6) % 7) - ((b.dia + 6) % 7));
  };
  const t = (min?: number) => (min === undefined ? "" : minutosATexto(min));
  return (
    <div className="gbx-week">
      <div className={`gbx-week-row gbx-week-h ${conDescanso ? "has-break" : ""}`}>
        <span>Día</span><span>Abre</span><span>Entrada</span><span>Salida</span>
        {conDescanso && <><span>Descanso de</span><span>a</span></>}
      </div>
      {ORDEN.map((d) => {
        const v = horario.find((x) => x.dia === d);
        const b = descansos?.find((x) => x.dia === d);
        return (
          <div key={d} className={`gbx-week-row ${conDescanso ? "has-break" : ""}`}>
            <span>{DIAS[d]}</span>
            <Toggle on={!!v} label={`Abrir el ${DIAS[d]}`} onChange={(on) => onHorario(set(horario, d, on ? {} : null, { dia: d, inicio: 600, fin: 1200 }))} />
            {v ? (
              <>
                <input className="gb-input" type="time" step={900} aria-label={`Entrada ${DIAS[d]}`} value={t(v.inicio)} onChange={(e) => { const m = textoAMinutos(e.target.value); if (!Number.isNaN(m)) onHorario(set(horario, d, { inicio: m }, v)); }} />
                <input className="gb-input" type="time" step={900} aria-label={`Salida ${DIAS[d]}`} value={t(v.fin)} onChange={(e) => { const m = textoAMinutos(e.target.value); if (!Number.isNaN(m)) onHorario(set(horario, d, { fin: m }, v)); }} />
                {conDescanso && (
                  <>
                    <input className="gb-input" type="time" step={900} aria-label={`Inicio del descanso ${DIAS[d]}`} value={t(b?.inicio)} onChange={(e) => { const m = textoAMinutos(e.target.value); onDescansos!(set(descansos ?? [], d, Number.isNaN(m) ? null : { inicio: m, fin: Math.max(m + 15, b?.fin ?? m + 45) }, { dia: d, inicio: m, fin: m + 45 })); }} />
                    <input className="gb-input" type="time" step={900} aria-label={`Fin del descanso ${DIAS[d]}`} value={t(b?.fin)} disabled={!b} onChange={(e) => { const m = textoAMinutos(e.target.value); if (b && !Number.isNaN(m)) onDescansos!(set(descansos ?? [], d, { fin: m }, b)); }} />
                  </>
                )}
              </>
            ) : (
              <span className="gb-mute" style={{ gridColumn: "span " + (conDescanso ? 4 : 2) }}>Cerrado</span>
            )}
          </div>
        );
      })}
    </div>
  );
}

/* ---------------------------------------------------------------- booking detail */

function DetalleReserva({ id, onClose }: { id: string; onClose: () => void }) {
  const { data, org, can } = usePanel();
  const n = useNombres(data);
  const run = useAction();
  const r = data.reservas.find((x) => x.id === id);
  const [cancelar, setCancelar] = useState(false);
  const [motivo, setMotivo] = useState("");
  const [err, setErr] = useState<string>();
  const [mover, setMover] = useState(false);
  if (!r) return <p className="gb-dim">Esta reservación ya no está disponible.</p>;
  const c = n.cliente(r);
  const xs = acciones(r, data.ahora, can);
  const puedeMover = can("reservations.write") && (r.estado === "pending" || r.estado === "confirmed");

  if (mover) return <Mover r={r} onDone={() => setMover(false)} />;
  return (
    <div style={{ display: "grid", gap: 18 }}>
      <div style={{ display: "flex", alignItems: "center", gap: 12, flexWrap: "wrap" }}>
        <span className="gbx-mono" style={{ fontSize: 16 }}>{r.folio}</span>
        <EstadoBadge estado={r.estado} />
        <span className="gb-mute gb-small" style={{ marginLeft: "auto" }}>{ORIGENES[r.origen]}</span>
      </div>
      <dl className="gbx-dl">
        <dt>Cliente</dt><dd><b>{c?.nombre ?? "Cliente"}</b>{c?.telefono && <> · <a className="gb-cyan" href={`tel:${c.telefono}`}>{telefonoBonito(c.telefono)}</a></>}</dd>
        <dt>{org.modo === "capacity" ? "Zona" : "Servicio"}</dt><dd>{n.servicio(r)}</dd>
        <dt>{org.recurso.uno}</dt><dd>{n.recurso(r)}</dd>
        <dt>Fecha</dt><dd>{capital(fechaLarga(r.desde, org.tz))}</dd>
        <dt>Hora</dt><dd>{hora(r.desde, org.tz)} – {hora(r.hasta, org.tz)} <span className="gb-mute">({duracion((r.hasta - r.desde) / 60_000)})</span></dd>
        {org.modo === "capacity" && <><dt>Personas</dt><dd>{r.personas}</dd></>}
        {r.notas && <><dt>Notas</dt><dd>{r.notas}</dd></>}
        {c?.notas && <><dt>Sobre el cliente</dt><dd>{c.notas}</dd></>}
      </dl>
      <div>
        <p className="gb-small gb-mute" style={{ marginBottom: 8 }}>Historial</p>
        <ol className="gbx-hist">
          {r.historial.map((h, i) => (
            <li key={i}><span><b>{ESTADOS[h.estado].nombre}</b>{h.motivo ? ` · ${h.motivo}` : ""}</span><small>{fechaHora(h.en, org.tz)} · {h.por}</small></li>
          ))}
        </ol>
      </div>
      {cancelar ? (
        <form className="gb-form" onSubmit={async (e) => {
          e.preventDefault();
          const res = await run(() => cambiarEstado(r.id, "cancelled", motivo), "Reservación cancelada.");
          if (res.ok) onClose(); else setErr(res.fields?.motivo);
        }}>
          <Field label="Motivo de la cancelación" error={err} hint="El cliente lo verá si consulta su folio.">
            <textarea className="gb-textarea" value={motivo} onChange={(e) => { setMotivo(e.target.value); setErr(undefined); }} aria-invalid={!!err} autoFocus />
          </Field>
          <div className="gb-actions">
            <button className="gb-btn gb-btn-danger">Cancelar reservación</button>
            <button type="button" className="gb-btn gb-btn-ghost" onClick={() => setCancelar(false)}>Volver</button>
          </div>
        </form>
      ) : (xs.length > 0 || puedeMover) && (
        <div className="gb-actions">
          {xs.filter((e) => e !== "cancelled").map((e) => (
            <button key={e} type="button" className={`gb-btn ${e === "no_show" ? "gb-btn-danger" : e === "confirmed" || e === "checked_in" ? "gb-btn-ok" : "gb-btn-pri"}`}
              onClick={() => run(() => cambiarEstado(r.id, e), `${ESTADOS[e].nombre}.`)}>{ACCION[e]}</button>
          ))}
          {puedeMover && <button type="button" className="gb-btn gb-btn-out" onClick={() => setMover(true)}>Cambiar horario</button>}
          {xs.includes("cancelled") && <button type="button" className="gb-btn gb-btn-ghost" onClick={() => setCancelar(true)}>Cancelar…</button>}
        </div>
      )}
    </div>
  );
}

function Mover({ r, onDone }: { r: Reserva; onDone: () => void }) {
  const { data, org } = usePanel();
  const run = useAction();
  const [dia, setDia] = useState(diaLocal(r.desde, org.tz));
  const [quien, setQuien] = useState(org.modo === "staff" ? r.empleadoId ?? "" : "");
  const [desde, setDesde] = useState<number | null>(null);
  const slots = useMemo(() => horarios(data, { servicioId: r.servicioId, dia, empleadoId: quien || null, personas: r.personas, excluir: r.id, panel: true }), [data, r, dia, quien]);
  return (
    <div className="gb-form">
      <div className="gb-form-2">
        <Field label="Día"><input className="gb-input" type="date" value={dia} min={data.hoy} onChange={(e) => { if (e.target.value) { setDia(e.target.value); setDesde(null); } }} /></Field>
        {org.modo === "staff" && (
          <Field label={org.recurso.uno}>
            <select className="gb-select" value={quien} onChange={(e) => { setQuien(e.target.value); setDesde(null); }}>
              <option value="">El que esté libre</option>
              {data.empleados.filter((e) => e.activo).map((e) => <option key={e.id} value={e.id}>{e.nombre}</option>)}
            </select>
          </Field>
        )}
      </div>
      <Field label={`Horarios libres el ${diaLargo(dia)}`}>
        {slots.length ? (
          <div className="gbx-slots">{slots.map((h) => <button key={h.desde} type="button" className="gbx-slot" aria-pressed={desde === h.desde} onClick={() => setDesde(h.desde)}>{h.hora}</button>)}</div>
        ) : <div className="gbx-empty-sm">No hay horarios libres ese día.</div>}
      </Field>
      <div className="gb-actions">
        <button type="button" className="gb-btn gb-btn-pri" disabled={desde === null} onClick={async () => {
          const res = await run(() => moverReserva(r.id, desde!, org.modo === "staff" ? quien || null : null), "Horario actualizado.");
          if (res.ok) onDone(); else setDesde(null);
        }}>Guardar nuevo horario</button>
        <button type="button" className="gb-btn gb-btn-ghost" onClick={onDone}>Volver</button>
      </div>
    </div>
  );
}

/* ---------------------------------------------------------------- new booking (phone or panel) */

function NuevaForm({ preset, onClose }: { preset: Preset; onClose: () => void }) {
  const { data, org } = usePanel();
  const run = useAction();
  const activos = data.servicios.filter((s) => s.activo);
  const [f, setF] = useState({
    servicioId: activos[0]?.id ?? "", empleadoId: org.modo === "staff" ? preset.recursoId ?? "" : "",
    personas: org.modo === "capacity" ? 2 : 1, dia: preset.dia ?? data.hoy, nombre: "", telefono: "", notas: "", origen: "phone" as "phone" | "panel",
  });
  const [desde, setDesde] = useState<number | null>(null);
  const [usarPreset, setUsarPreset] = useState(preset.min !== undefined);
  const [errs, setErrs] = useState<Record<string, string>>({});
  const slots = useMemo(() => horarios(data, { servicioId: f.servicioId, dia: f.dia, empleadoId: f.empleadoId || null, personas: f.personas, panel: true }), [data, f.servicioId, f.dia, f.empleadoId, f.personas]);
  const elegido = desde ?? (usarPreset ? slots.find((h) => h.min >= preset.min! && h.min < preset.min! + 60)?.desde ?? null : null);
  const cambia = (p: Partial<typeof f>) => { setF({ ...f, ...p }); setDesde(null); setUsarPreset(false); };
  const s = activos.find((x) => x.id === f.servicioId);
  const capaces = data.empleados.filter((e) => e.activo && (!s?.empleados?.length || s.empleados.includes(e.id)));

  return (
    <form className="gb-form" noValidate onSubmit={async (e) => {
      e.preventDefault();
      if (elegido === null) { setErrs({ hora: "Elige un horario." }); return; }
      const res = await run(() => crearReserva({ ...f, empleadoId: f.empleadoId || null, desde: elegido }), "Reservación creada.");
      if (res.ok) onClose();
      else { setErrs(res.fields ?? {}); if (res.code === "slot_taken") { setDesde(null); setUsarPreset(false); } }
    }}>
      <div className="gb-form-2">
        <Field label={org.modo === "capacity" ? "Zona" : "Servicio"}>
          <select className="gb-select" value={f.servicioId} onChange={(e) => cambia({ servicioId: e.target.value })}>
            {activos.map((x) => <option key={x.id} value={x.id}>{x.nombre}{x.precio ? ` · $${x.precio}` : ""}</option>)}
          </select>
        </Field>
        {org.modo === "staff" ? (
          <Field label={org.recurso.uno}>
            <select className="gb-select" value={f.empleadoId} onChange={(e) => cambia({ empleadoId: e.target.value })}>
              <option value="">El que esté libre</option>
              {capaces.map((x) => <option key={x.id} value={x.id}>{x.nombre}</option>)}
            </select>
          </Field>
        ) : (
          <Field label="Personas">
            <select className="gb-select" value={f.personas} onChange={(e) => cambia({ personas: Number(e.target.value) })}>
              {Array.from({ length: org.reglas.maxPersonas }, (_, i) => i + 1).map((k) => <option key={k} value={k}>{k} {k === 1 ? "persona" : "personas"}</option>)}
            </select>
          </Field>
        )}
      </div>
      <Field label="Día"><input className="gb-input" type="date" value={f.dia} min={data.hoy} onChange={(e) => e.target.value && cambia({ dia: e.target.value })} /></Field>
      <Field label="Hora" error={errs.hora}>
        {slots.length ? (
          <div className="gbx-slots" role="group" aria-label="Horarios libres">
            {slots.map((h) => <button key={h.desde} type="button" className="gbx-slot" aria-pressed={elegido === h.desde} onClick={() => { setDesde(h.desde); setErrs({ ...errs, hora: "" }); }}>{h.hora}</button>)}
          </div>
        ) : <div className="gbx-empty-sm">No hay horarios libres ese día. Prueba otro día{org.modo === "staff" ? ` u otro ${org.recurso.uno.toLowerCase()}` : ""}.</div>}
      </Field>
      <div className="gb-form-2">
        <Field label="Nombre del cliente" error={errs.nombre}><input className="gb-input" value={f.nombre} onChange={(e) => { setF({ ...f, nombre: e.target.value }); setErrs({ ...errs, nombre: "" }); }} aria-invalid={!!errs.nombre} autoComplete="off" /></Field>
        <Field label="Teléfono" error={errs.telefono} hint="Si ya es cliente, se une a su historial."><input className="gb-input" type="tel" inputMode="tel" value={f.telefono} onChange={(e) => { setF({ ...f, telefono: e.target.value }); setErrs({ ...errs, telefono: "" }); }} aria-invalid={!!errs.telefono} autoComplete="off" /></Field>
      </div>
      <div className="gb-form-2">
        <Field label="¿Cómo la pidió?">
          <select className="gb-select" value={f.origen} onChange={(e) => setF({ ...f, origen: e.target.value as "phone" | "panel" })}>
            <option value="phone">Por teléfono</option>
            <option value="panel">En el mostrador</option>
          </select>
        </Field>
        <Field label="Notas (opcional)"><input className="gb-input" value={f.notas} maxLength={300} onChange={(e) => setF({ ...f, notas: e.target.value })} /></Field>
      </div>
      <div className="gb-actions">
        <button className="gb-btn gb-btn-pri">Crear reservación</button>
        <button type="button" className="gb-btn gb-btn-ghost" onClick={onClose}>Cancelar</button>
      </div>
    </form>
  );
}

function SinCitaForm({ onClose }: { onClose: () => void }) {
  const { data, org } = usePanel();
  const run = useAction();
  const activos = data.servicios.filter((s) => s.activo);
  const [f, setF] = useState({ servicioId: activos[0]?.id ?? "", empleadoId: "", personas: 2, nombre: "", telefono: "" });
  const [errs, setErrs] = useState<Record<string, string>>({});
  return (
    <form className="gb-form" noValidate onSubmit={async (e) => {
      e.preventDefault();
      const res = await run(() => llegadaSinCita({ ...f, empleadoId: f.empleadoId || null, personas: org.modo === "capacity" ? f.personas : 1 }), "Llegada registrada.");
      if (res.ok) { onClose(); } else setErrs(res.fields ?? {});
    }}>
      <p className="gb-dim gb-small">Empieza ahora con {org.modo === "staff" ? `el ${org.recurso.uno.toLowerCase()}` : "la mesa"} que esté libre. El sistema revisa que no se cruce con ninguna cita.</p>
      <div className="gb-form-2">
        <Field label={org.modo === "capacity" ? "Zona" : "Servicio"} error={errs.servicioId}>
          <select className="gb-select" value={f.servicioId} onChange={(e) => setF({ ...f, servicioId: e.target.value })}>
            {activos.map((x) => <option key={x.id} value={x.id}>{x.nombre}</option>)}
          </select>
        </Field>
        {org.modo === "staff" ? (
          <Field label={org.recurso.uno}>
            <select className="gb-select" value={f.empleadoId} onChange={(e) => setF({ ...f, empleadoId: e.target.value })}>
              <option value="">El que esté libre</option>
              {data.empleados.filter((x) => x.activo).map((x) => <option key={x.id} value={x.id}>{x.nombre}</option>)}
            </select>
          </Field>
        ) : (
          <Field label="Personas">
            <select className="gb-select" value={f.personas} onChange={(e) => setF({ ...f, personas: Number(e.target.value) })}>
              {Array.from({ length: org.reglas.maxPersonas }, (_, i) => i + 1).map((k) => <option key={k} value={k}>{k}</option>)}
            </select>
          </Field>
        )}
      </div>
      <div className="gb-form-2">
        <Field label="Nombre" error={errs.nombre}><input className="gb-input" value={f.nombre} onChange={(e) => setF({ ...f, nombre: e.target.value })} aria-invalid={!!errs.nombre} autoComplete="off" /></Field>
        <Field label="Teléfono (opcional)" error={errs.telefono}><input className="gb-input" type="tel" inputMode="tel" value={f.telefono} onChange={(e) => setF({ ...f, telefono: e.target.value })} aria-invalid={!!errs.telefono} autoComplete="off" /></Field>
      </div>
      <div className="gb-actions">
        <button className="gb-btn gb-btn-ok">Registrar llegada</button>
        <button type="button" className="gb-btn gb-btn-ghost" onClick={onClose}>Cancelar</button>
      </div>
    </form>
  );
}

/* ---------------------------------------------------------------- shell */

const NAV: { href: string; label: string; icon: React.ReactNode; show: (g: GB) => boolean }[] = [
  { href: APP, label: "Inicio", icon: <IcHome />, show: () => true },
  { href: `${APP}/calendario`, label: "Calendario", icon: <IcCalendar />, show: () => true },
  { href: `${APP}/reservaciones`, label: "Reservaciones", icon: <IcList />, show: () => true },
  { href: `${APP}/recepcion`, label: "Recepción", icon: <IcDoor />, show: (g) => g.can("attendance.write") && g.role !== "employee" },
  { href: `${APP}/servicios`, label: "Servicios", icon: <IcScissors />, show: (g) => g.role !== "employee" },
  { href: `${APP}/equipo`, label: "Equipo y horarios", icon: <IcUsers />, show: (g) => g.role !== "employee" },
  { href: `${APP}/clientes`, label: "Clientes", icon: <IcUser />, show: (g) => g.can("customers.read") },
  { href: `${APP}/configuracion`, label: "Configuración", icon: <IcSettings />, show: (g) => g.can("settings.write") || g.can("billing.write") },
];

export function Shell({ children }: { children: React.ReactNode }) {
  const gb = useGB();
  const router = useRouter();
  const path = usePathname();
  const [abierto, setAbierto] = useState<string | null>(null);
  const [nueva, setNueva] = useState<Preset | null>(null);
  const [sinCita, setSinCita] = useState(false);
  const [menu, setMenu] = useState(false);
  const [pop, setPop] = useState<"bell" | null>(null);
  const [q, setQ] = useState("");
  const listo = gb.ready && gb.data && gb.org && gb.user;

  useEffect(() => {
    if (gb.ready && !(gb.data && gb.org)) router.replace(`${BASE}/entrar`);
  }, [gb.ready, gb.data, gb.org, router]);
  // close menus when the route changes (state adjusted during render, no effect)
  const [ruta, setRuta] = useState(path);
  if (ruta !== path) { setRuta(path); setMenu(false); setPop(null); setQ(""); }

  const ui = useMemo<PanelCtx>(() => ({ abrir: setAbierto, nueva: (p) => setNueva(p ?? {}), sinCita: () => setSinCita(true) }), []);

  const ds = gb.data;
  const pendientes = useMemo(() => (ds ? ds.reservas.filter((r) => r.estado === "pending" && r.desde > ds.ahora) : []), [ds]);
  const resultados = useMemo(() => {
    if (!ds || q.trim().length < 2) return [];
    const t = q.trim().toLowerCase();
    const dig = t.replace(/\D/g, "");
    const cli = new Map(ds.clientes.map((c) => [c.id, c]));
    return ds.reservas.filter((r) => {
      const c = cli.get(r.clienteId);
      return r.folio.toLowerCase().includes(t) || c?.nombre.toLowerCase().includes(t) || (dig.length >= 4 && c?.telefono.includes(dig));
    }).sort((a, b) => Math.abs(a.desde - ds.ahora) - Math.abs(b.desde - ds.ahora)).slice(0, 7);
  }, [ds, q]);

  if (!listo) return <div className="gbx-loading">Cargando tu panel…</div>;
  const { org, user, role, data } = gb as Required<GB>;
  const plan = PLANES[org.plan];
  const activos = data.empleados.filter((e) => e.activo).length;
  const delMes = data.reservas.filter((r) => r.desde >= Date.parse(`${data.hoy.slice(0, 7)}-01T00:00:00Z`) && r.origen !== "walk_in").length;
  const uso = plan.reservasMes ? { v: delMes, max: plan.reservasMes, que: "reservaciones este mes" } : plan.empleados ? { v: org.modo === "capacity" ? data.mesas.filter((m) => m.activa).length : activos, max: plan.empleados, que: org.modo === "capacity" ? "mesas activas" : "empleados activos" } : null;
  const pct = uso ? Math.min(100, Math.round((uso.v / uso.max) * 100)) : 0;
  const nombreCli = (id: string) => data.clientes.find((c) => c.id === id)?.nombre ?? "Cliente";

  return (
    <Ctx.Provider value={ui}>
      <div className={`gbx ${menu ? "is-open" : ""}`}>
        {menu && <button type="button" className="gbx-scrim" aria-label="Cerrar menú" onClick={() => setMenu(false)} />}
        <aside className="gbx-side" aria-label="Menú del panel">
          <div className="gbx-side-top">
            <Link href={BASE} aria-label="GhostBooking, ir al sitio"><Lockup /></Link>
            <button type="button" className="gb-icon-btn gbx-burger" aria-label="Cerrar menú" onClick={() => setMenu(false)}><IcChevL /></button>
          </div>
          <div className="gbx-org-wrap">
            <div className="gbx-org">
              <span className="gbx-org-ic" aria-hidden="true">{iniciales(org.nombre)}</span>
              <span><b>{org.nombre}</b><small>{ROLES[role].nombre} · Plan {plan.nombre}</small></span>
              {gb.orgs.length > 1 && <small className="gb-cyan">Cambiar</small>}
            </div>
            {gb.orgs.length > 1 && (
              <select aria-label="Cambiar de negocio" value={org.id} onChange={(e) => switchOrg(e.target.value)}>
                {gb.orgs.map((o) => <option key={o.org.id} value={o.org.id}>{o.org.nombre} ({ROLES[o.role].nombre})</option>)}
              </select>
            )}
          </div>
          <nav className="gbx-nav">
            {NAV.filter((x) => x.show(gb)).map((x) => {
              const on = x.href === APP ? path === APP : path?.startsWith(x.href);
              return (
                <Link key={x.href} href={x.href} aria-current={on ? "page" : undefined}>
                  {x.icon}{x.label}
                  {x.href.endsWith("/reservaciones") && pendientes.length > 0 && <span className="gbx-nav-count" aria-label={`${pendientes.length} por confirmar`}>{pendientes.length}</span>}
                </Link>
              );
            })}
          </nav>
          {uso && (
            <div className="gbx-usage">
              <b>Tu plan {plan.nombre}</b>
              <p>Usas {uso.v} de {uso.max} {uso.que}.{pct >= 80 ? " Ya casi llegas al límite." : ""}</p>
              <div className={`gbx-bar ${pct < 80 ? "is-ok" : ""}`}><i style={{ width: `${pct}%` }} /></div>
              <div className="gbx-usage-row">
                <a href={pub(org.slug)} target="_blank" rel="noopener noreferrer">Página pública</a>
                {gb.can("billing.write") && <Link href={`${APP}/configuracion#plan`}>Mejorar plan</Link>}
              </div>
            </div>
          )}
          <button type="button" className="gbx-logout" onClick={() => { logout(); router.push(`${BASE}/entrar`); }}><IcLogout /> Salir</button>
        </aside>

        <div className="gbx-main">
          <div className="gbx-top">
            <button type="button" className="gbx-round gbx-burger" aria-label="Abrir menú" onClick={() => setMenu(true)}><IcMenu /></button>
            <div className="gbx-search">
              <IcSearch />
              <input type="search" placeholder="Buscar folio, cliente o teléfono" aria-label="Buscar reservaciones" value={q} onChange={(e) => setQ(e.target.value)} onKeyDown={(e) => e.key === "Escape" && setQ("")} />
              {q.trim().length >= 2 && (
                <div className="gbx-pop gbx-results">
                  <span className="gbx-pop-h">{resultados.length ? "Reservaciones" : "Sin resultados"}</span>
                  {resultados.map((r) => (
                    <button key={r.id} type="button" onClick={() => { setAbierto(r.id); setQ(""); }}>
                      <span><b>{nombreCli(r.clienteId)}</b> · <span className="gbx-mono">{r.folio}</span></span>
                      <small>{capital(fechaLarga(r.desde, org.tz))}, {hora(r.desde, org.tz)} · {ESTADOS[r.estado].nombre}</small>
                    </button>
                  ))}
                </div>
              )}
            </div>
            <div className="gbx-top-r">
              <a className="gbx-round is-hide-sm" href={pub(org.slug)} target="_blank" rel="noopener noreferrer" aria-label="Ver la página pública de reservas" title="Página pública"><IcGlobe /></a>
              <div style={{ position: "relative" }}>
                <button type="button" className="gbx-round" aria-label={`Avisos: ${pendientes.length} por confirmar`} aria-expanded={pop === "bell"} onClick={() => setPop(pop === "bell" ? null : "bell")}>
                  <IcBell />{pendientes.length > 0 && <span className="gbx-dot" />}
                </button>
                {pop === "bell" && (
                  <div className="gbx-pop">
                    <span className="gbx-pop-h">{pendientes.length ? `${pendientes.length} por confirmar` : "Todo al día"}</span>
                    {pendientes.length === 0 && <p className="gb-dim gb-small" style={{ padding: "0 10px 10px" }}>No hay solicitudes esperando confirmación.</p>}
                    {pendientes.slice(0, 6).map((r) => (
                      <button key={r.id} type="button" onClick={() => { setAbierto(r.id); setPop(null); }}>
                        <b>{nombreCli(r.clienteId)}{r.personas > 1 ? ` · ${r.personas} personas` : ""}</b>
                        <small>{capital(fechaLarga(r.desde, org.tz))}, {hora(r.desde, org.tz)}</small>
                      </button>
                    ))}
                  </div>
                )}
              </div>
              <div className="gbx-me">
                <span className="gbx-av" aria-hidden="true">{iniciales(user.nombre)}</span>
                <div><b>{user.nombre}</b><small>{ROLES[role].nombre}</small></div>
              </div>
            </div>
          </div>
          <main className="gbx-body">{children}</main>
        </div>
      </div>

      <Modal open={!!abierto} onClose={() => setAbierto(null)} title="Reservación">
        {abierto && <DetalleReserva id={abierto} onClose={() => setAbierto(null)} />}
      </Modal>
      <Modal open={!!nueva} onClose={() => setNueva(null)} title="Nueva reservación" wide>
        {nueva && <NuevaForm preset={nueva} onClose={() => setNueva(null)} />}
      </Modal>
      <Modal open={sinCita} onClose={() => setSinCita(false)} title="Llegó sin cita">
        {sinCita && <SinCitaForm onClose={() => setSinCita(false)} />}
      </Modal>
    </Ctx.Provider>
  );
}

