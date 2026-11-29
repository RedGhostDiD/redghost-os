"use client";

import Image from "next/image";
import { useState } from "react";
import { DIAS_CORTOS, ROLES, iniciales, type Empleado, type Mesa } from "../../_lib/data";
import { capital, fechaLarga, hora, minutosATexto, textoAMinutos } from "../../_lib/fechas";
import { PageHead, SemanaEditor, Toggle, usePanel } from "../../_lib/Panel";
import { DEMO_MEMBERS, DEMO_USERS } from "../../_lib/seed";
import { borrarBloqueo, crearBloqueo, guardarEmpleado, guardarMesa } from "../../_lib/store";
import { Field, IcLock, IcPlus, IcTrash, Modal, useAction, useToast } from "../../_lib/ui";

type BEmpleado = Omit<Empleado, "id" | "orgId"> & { id?: string };
type BMesa = Omit<Mesa, "id" | "orgId"> & { id?: string };

const resumen = (e: Empleado) => {
  const ds = [1, 2, 3, 4, 5, 6, 0].filter((d) => e.horario.some((v) => v.dia === d));
  return ds.length ? ds.map((d) => DIAS_CORTOS[d]).join(" · ") : "Sin horario";
};

function FormEmpleado({ e, onClose }: { e: BEmpleado; onClose: () => void }) {
  const run = useAction();
  const [f, setF] = useState(e);
  const [errs, setErrs] = useState<Record<string, string>>({});
  return (
    <form className="gb-form" noValidate onSubmit={async (ev) => {
      ev.preventDefault();
      const r = await run(() => guardarEmpleado(f), e.id ? "Cambios guardados." : "Persona agregada.");
      if (r.ok) onClose(); else setErrs(r.fields ?? {});
    }}>
      <div className="gb-form-2">
        <Field label="Nombre" error={errs.nombre}><input className="gb-input" value={f.nombre} onChange={(x) => setF({ ...f, nombre: x.target.value })} aria-invalid={!!errs.nombre} /></Field>
        <Field label="Puesto o especialidad"><input className="gb-input" value={f.puesto} onChange={(x) => setF({ ...f, puesto: x.target.value })} /></Field>
      </div>
      <div className="gb-field">
        <span>Horario semanal y descanso</span>
        <SemanaEditor horario={f.horario} onHorario={(h) => setF({ ...f, horario: h })} descansos={f.descansos} onDescansos={(d) => setF({ ...f, descansos: d })} />
      </div>
      <label className="gb-field" style={{ display: "flex", alignItems: "center", gap: 12 }}>
        <Toggle on={f.activo} onChange={(v) => setF({ ...f, activo: v })} label="Activo" />
        <span>{f.activo ? "Activo: recibe citas" : "Inactivo: no recibe citas nuevas"}</span>
      </label>
      <div className="gb-actions">
        <button className="gb-btn gb-btn-pri">Guardar</button>
        <button type="button" className="gb-btn gb-btn-ghost" onClick={onClose}>Cancelar</button>
      </div>
    </form>
  );
}

function FormMesa({ m, onClose }: { m: BMesa; onClose: () => void }) {
  const run = useAction();
  const { data } = usePanel();
  const [f, setF] = useState(m);
  const [errs, setErrs] = useState<Record<string, string>>({});
  const zonas = [...new Set(data.mesas.map((x) => x.zona))];
  return (
    <form className="gb-form" noValidate onSubmit={async (ev) => {
      ev.preventDefault();
      const r = await run(() => guardarMesa(f), m.id ? "Mesa guardada." : "Mesa agregada.");
      if (r.ok) onClose(); else setErrs(r.fields ?? {});
    }}>
      <div className="gb-form-2">
        <Field label="Nombre" error={errs.nombre}><input className="gb-input" value={f.nombre} onChange={(x) => setF({ ...f, nombre: x.target.value })} aria-invalid={!!errs.nombre} /></Field>
        <Field label="Capacidad (personas)" error={errs.capacidad}><input className="gb-input" type="number" min={1} max={30} value={f.capacidad} onChange={(x) => setF({ ...f, capacidad: Number(x.target.value) })} /></Field>
      </div>
      <Field label="Zona">
        <select className="gb-select" value={f.zona} onChange={(x) => setF({ ...f, zona: x.target.value })}>{zonas.map((z) => <option key={z}>{z}</option>)}</select>
      </Field>
      <label className="gb-field" style={{ display: "flex", alignItems: "center", gap: 12 }}>
        <Toggle on={f.activa} onChange={(v) => setF({ ...f, activa: v })} label="Mesa activa" />
        <span>{f.activa ? "Disponible para reservar" : "Fuera de servicio"}</span>
      </label>
      <div className="gb-actions">
        <button className="gb-btn gb-btn-pri">Guardar</button>
        <button type="button" className="gb-btn gb-btn-ghost" onClick={onClose}>Cancelar</button>
      </div>
    </form>
  );
}

function FormBloqueo({ onClose }: { onClose: () => void }) {
  const { data, org } = usePanel();
  const run = useAction();
  const toast = useToast();
  const [f, setF] = useState({ empleadoId: "", dia: data.hoy, inicio: "14:00", fin: "16:00", motivo: "" });
  const [errs, setErrs] = useState<Record<string, string>>({});
  return (
    <form className="gb-form" noValidate onSubmit={async (ev) => {
      ev.preventDefault();
      const r = await run(() => crearBloqueo({ empleadoId: f.empleadoId || undefined, dia: f.dia, inicio: textoAMinutos(f.inicio), fin: textoAMinutos(f.fin), motivo: f.motivo }), "Horario bloqueado.");
      if (r.ok) {
        if (r.value > 0) toast(`Ojo: ya hay ${r.value} ${r.value === 1 ? "reservación" : "reservaciones"} en ese horario. Muévelas desde el calendario.`, "info");
        onClose();
      } else setErrs(r.fields ?? {});
    }}>
      {org.modo === "staff" && (
        <Field label="¿A quién?">
          <select className="gb-select" value={f.empleadoId} onChange={(x) => setF({ ...f, empleadoId: x.target.value })}>
            <option value="">Todo el negocio</option>
            {data.empleados.map((x) => <option key={x.id} value={x.id}>{x.nombre}</option>)}
          </select>
        </Field>
      )}
      <div className="gb-form-2">
        <Field label="Día"><input className="gb-input" type="date" value={f.dia} min={data.hoy} onChange={(x) => x.target.value && setF({ ...f, dia: x.target.value })} /></Field>
        <div className="gb-form-2">
          <Field label="De"><input className="gb-input" type="time" step={900} value={f.inicio} onChange={(x) => setF({ ...f, inicio: x.target.value })} /></Field>
          <Field label="A"><input className="gb-input" type="time" step={900} value={f.fin} onChange={(x) => setF({ ...f, fin: x.target.value })} /></Field>
        </div>
      </div>
      <Field label="Motivo" error={errs.motivo} hint="Solo lo ve tu equipo."><input className="gb-input" value={f.motivo} placeholder="Junta, vacaciones, evento privado…" onChange={(x) => setF({ ...f, motivo: x.target.value })} aria-invalid={!!errs.motivo} /></Field>
      <div className="gb-actions">
        <button className="gb-btn gb-btn-pri">Bloquear horario</button>
        <button type="button" className="gb-btn gb-btn-ghost" onClick={onClose}>Cancelar</button>
      </div>
    </form>
  );
}

export default function Equipo() {
  const { data, org, can, user } = usePanel();
  const run = useAction();
  const [emp, setEmp] = useState<BEmpleado | null>(null);
  const [mesa, setMesa] = useState<BMesa | null>(null);
  const [bloq, setBloq] = useState(false);
  const puede = can("staff.write");
  const bloqueos = data.bloqueos.filter((b) => b.hasta > data.ahora).sort((a, b) => a.desde - b.desde);
  const accesos = DEMO_MEMBERS.filter((m) => m.orgId === org.id).map((m) => ({ ...m, nombre: DEMO_USERS.find((u) => u.id === m.userId)?.nombre ?? "" }));
  if (!accesos.some((a) => a.userId === user.id)) accesos.unshift({ userId: user.id, orgId: org.id, role: "owner", nombre: user.nombre });
  const nuevoEmp: BEmpleado = { nombre: "", puesto: "", horario: org.horario.map((v) => ({ ...v })), descansos: [], activo: true };

  return (
    <section className="gbx-page">
      <PageHead title={org.modo === "capacity" ? "Mesas y horarios" : "Equipo y horarios"} sub={org.modo === "capacity" ? "Las mesas que se pueden reservar y los horarios bloqueados" : "Quién atiende, en qué horario y cuándo descansa"}>
        {can("schedule.block") && <button type="button" className="gb-btn gb-btn-out" style={{ height: 50, borderRadius: 12 }} onClick={() => setBloq(true)}><IcLock /> Bloquear horario</button>}
        {puede && <button type="button" className="gb-btn gb-btn-pri" onClick={() => (org.modo === "staff" ? setEmp(nuevoEmp) : setMesa({ nombre: "", zona: data.mesas[0]?.zona ?? "Salón", capacidad: 4, activa: true }))}><IcPlus /> {org.modo === "staff" ? "Agregar persona" : "Agregar mesa"}</button>}
      </PageHead>
      {!puede && <div className="gbx-note is-info"><IcLock /><span>Tu rol puede ver al equipo pero no cambiarlo.</span></div>}

      <div className="gbx-cards">
        {org.modo === "staff"
          ? data.empleados.map((e) => (
              <button key={e.id} type="button" className={`gbx-card ${e.activo ? "" : "is-off"}`} disabled={!puede} onClick={() => setEmp(e)}>
                <div className="gbx-card-h">
                  <span className="gbx-av">{e.foto ? <Image src={e.foto} alt="" width={40} height={40} /> : iniciales(e.nombre)}</span>
                  <span><b>{e.nombre}</b><small>{e.puesto}</small></span>
                </div>
                <div className="gbx-card-meta">
                  <span>{resumen(e)}</span>
                  {e.descansos[0] && <span>Descanso {minutosATexto(e.descansos[0].inicio)}–{minutosATexto(e.descansos[0].fin)}</span>}
                  {!e.activo && <span>Inactivo</span>}
                </div>
              </button>
            ))
          : data.mesas.map((m) => (
              <button key={m.id} type="button" className={`gbx-card ${m.activa ? "" : "is-off"}`} disabled={!puede} onClick={() => setMesa(m)}>
                <div className="gbx-card-h">
                  <span className="gbx-av">{m.nombre}</span>
                  <span><b>Mesa {m.nombre}</b><small>{m.zona}</small></span>
                </div>
                <div className="gbx-card-meta"><span>Hasta {m.capacidad} personas</span>{!m.activa && <span>Fuera de servicio</span>}</div>
              </button>
            ))}
      </div>

      <div className="gbx-grid-2 is-even">
        <div className="gbx-inner">
          <div className="gbx-inner-h"><h2>Horarios bloqueados</h2></div>
          {bloqueos.length ? (
            <div className="gbx-list">
              {bloqueos.map((b) => (
                <div key={b.id} className="gbx-row" style={{ cursor: "default" }}>
                  <span className="gbx-row-t">{hora(b.desde, org.tz)}<small>{hora(b.hasta, org.tz)}</small></span>
                  <span><b>{b.motivo}</b><span>{capital(fechaLarga(b.desde, org.tz))} · {b.empleadoId ? data.empleados.find((e) => e.id === b.empleadoId)?.nombre : "Todo el negocio"}</span></span>
                  {can("schedule.block") && <span className="gbx-row-actions"><button type="button" className="gb-btn gb-btn-sm gb-btn-ghost" aria-label={`Quitar bloqueo: ${b.motivo}`} onClick={() => run(() => borrarBloqueo(b.id), "Bloqueo eliminado.")}><IcTrash /> Quitar</button></span>}
                </div>
              ))}
            </div>
          ) : <div className="gbx-empty-sm">No hay horarios bloqueados.</div>}
        </div>
        <div className="gbx-inner">
          <div className="gbx-inner-h"><h2>Quién entra al panel</h2></div>
          <div className="gbx-list">
            {accesos.map((a) => (
              <div key={a.userId} className="gbx-row" style={{ cursor: "default", gridTemplateColumns: "44px minmax(0,1fr) auto" }}>
                <span className="gbx-av">{iniciales(a.nombre)}</span>
                <span><b>{a.nombre}{a.userId === user.id ? " (tú)" : ""}</b><span>{ROLES[a.role].resumen}</span></span>
                <span className="gb-badge is-gray">{ROLES[a.role].nombre}</span>
              </div>
            ))}
          </div>
          <p className="gb-small gb-mute">Cada rol ve solo lo que necesita. Un empleado ve únicamente sus propias citas.</p>
        </div>
      </div>

      <Modal open={!!emp} onClose={() => setEmp(null)} title={emp?.id ? "Editar persona" : "Agregar persona"} wide>{emp && <FormEmpleado e={emp} onClose={() => setEmp(null)} />}</Modal>
      <Modal open={!!mesa} onClose={() => setMesa(null)} title={mesa?.id ? "Editar mesa" : "Agregar mesa"}>{mesa && <FormMesa m={mesa} onClose={() => setMesa(null)} />}</Modal>
      <Modal open={bloq} onClose={() => setBloq(false)} title="Bloquear horario">{bloq && <FormBloqueo onClose={() => setBloq(false)} />}</Modal>
    </section>
  );
}
