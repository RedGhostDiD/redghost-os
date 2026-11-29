"use client";

import { useState } from "react";
import { duracion, pesos, type Servicio } from "../../_lib/data";
import { PageHead, Toggle, usePanel } from "../../_lib/Panel";
import { guardarServicio } from "../../_lib/store";
import { Field, IcLock, IcPlus, Modal, useAction } from "../../_lib/ui";

type Borrador = Omit<Servicio, "id" | "orgId"> & { id?: string };

function Form({ s, onClose }: { s: Borrador; onClose: () => void }) {
  const { data, org } = usePanel();
  const run = useAction();
  const [f, setF] = useState<Borrador>(s);
  const [errs, setErrs] = useState<Record<string, string>>({});
  const zonas = [...new Set(data.mesas.map((m) => m.zona))];
  const num = (k: "minutos" | "buffer" | "precio") => (e: React.ChangeEvent<HTMLInputElement>) => { setF({ ...f, [k]: Number(e.target.value) }); setErrs({ ...errs, [k]: "" }); };
  return (
    <form className="gb-form" noValidate onSubmit={async (e) => {
      e.preventDefault();
      const r = await run(() => guardarServicio(f), s.id ? "Cambios guardados." : "Servicio creado.");
      if (r.ok) onClose(); else setErrs(r.fields ?? {});
    }}>
      <Field label="Nombre" error={errs.nombre}><input className="gb-input" value={f.nombre} onChange={(e) => setF({ ...f, nombre: e.target.value })} aria-invalid={!!errs.nombre} /></Field>
      <Field label="Descripción" hint="Se ve en la página pública."><textarea className="gb-textarea" value={f.descripcion} maxLength={160} onChange={(e) => setF({ ...f, descripcion: e.target.value })} /></Field>
      <div className="gb-form-2">
        <Field label={org.modo === "capacity" ? "Tiempo de mesa (min)" : "Duración (min)"} error={errs.minutos}><input className="gb-input" type="number" min={5} max={480} step={5} value={f.minutos} onChange={num("minutos")} /></Field>
        <Field label="Preparación después (min)" error={errs.buffer} hint="Limpieza o preparación; nadie puede reservar ese tiempo."><input className="gb-input" type="number" min={0} max={120} step={5} value={f.buffer} onChange={num("buffer")} /></Field>
      </div>
      {org.modo === "staff" ? (
        <>
          <Field label="Precio (MXN)" error={errs.precio}><input className="gb-input" type="number" min={0} step={10} value={f.precio} onChange={num("precio")} /></Field>
          <div className="gb-field">
            <span>¿Quién lo hace?</span>
            <div className="gbx-checks">
              {data.empleados.map((x) => (
                <label key={x.id}>
                  <input type="checkbox" checked={!f.empleados?.length || f.empleados.includes(x.id)} onChange={(e) => {
                    const todos = data.empleados.map((y) => y.id);
                    const base = f.empleados?.length ? f.empleados : todos;
                    const next = e.target.checked ? [...base, x.id] : base.filter((id) => id !== x.id);
                    setF({ ...f, empleados: next.length === todos.length ? [] : next });
                  }} />
                  {x.nombre}
                </label>
              ))}
            </div>
            <small className="gb-hint">Si marcas a todos, también lo podrán hacer los que contrates después.</small>
          </div>
        </>
      ) : (
        <Field label="Zona">
          <select className="gb-select" value={f.zona ?? ""} onChange={(e) => setF({ ...f, zona: e.target.value || undefined })}>
            <option value="">Cualquier zona</option>
            {zonas.map((z) => <option key={z} value={z}>{z}</option>)}
          </select>
        </Field>
      )}
      <label className="gb-field" style={{ display: "flex", alignItems: "center", gap: 12 }}>
        <Toggle on={f.activo} onChange={(v) => setF({ ...f, activo: v })} label="Servicio activo" />
        <span>{f.activo ? "Activo: se puede reservar" : "Oculto: no aparece en la página pública"}</span>
      </label>
      <div className="gb-actions">
        <button className="gb-btn gb-btn-pri">Guardar</button>
        <button type="button" className="gb-btn gb-btn-ghost" onClick={onClose}>Cancelar</button>
      </div>
    </form>
  );
}

export default function Servicios() {
  const { data, org, can } = usePanel();
  const [edit, setEdit] = useState<Borrador | null>(null);
  const puede = can("services.write");
  const nombre = (id: string) => data.empleados.find((e) => e.id === id)?.nombre.split(" ")[0];
  const nuevo: Borrador = { nombre: "", descripcion: "", minutos: org.modo === "capacity" ? 105 : 45, buffer: org.modo === "capacity" ? 15 : 5, precio: 0, activo: true, empleados: [] };

  return (
    <section className="gbx-page">
      <PageHead title={org.modo === "capacity" ? "Zonas y tiempos" : "Servicios"} sub={org.modo === "capacity" ? "Lo que el cliente elige al reservar y cuánto tiempo se aparta la mesa" : "Lo que tus clientes pueden reservar, con su duración y precio"}>
        {puede && <button type="button" className="gb-btn gb-btn-pri" onClick={() => setEdit(nuevo)}><IcPlus /> Nuevo {org.modo === "capacity" ? "tipo de mesa" : "servicio"}</button>}
      </PageHead>
      {!puede && <div className="gbx-note is-info"><IcLock /><span>Tu rol puede ver el catálogo pero no cambiarlo. Pídele al dueño o a un administrador.</span></div>}
      <div className="gbx-cards">
        {data.servicios.map((s) => {
          const contenido = (
            <>
              <div className="gbx-card-h"><span><b>{s.nombre}</b><small>{s.activo ? (s.precio ? pesos(s.precio) : s.zona ?? "Sin precio") : "Oculto"}</small></span></div>
              <p>{s.descripcion}</p>
              <div className="gbx-card-meta">
                <span>{duracion(s.minutos)}</span>
                {s.buffer > 0 && <span>+{s.buffer} min de preparación</span>}
                {org.modo === "staff" && <span>{s.empleados?.length ? s.empleados.map(nombre).join(", ") : "Todo el equipo"}</span>}
              </div>
            </>
          );
          return puede
            ? <button key={s.id} type="button" className={`gbx-card ${s.activo ? "" : "is-off"}`} onClick={() => setEdit(s)}>{contenido}</button>
            : <div key={s.id} className={`gbx-card ${s.activo ? "" : "is-off"}`}>{contenido}</div>;
        })}
      </div>
      <Modal open={!!edit} onClose={() => setEdit(null)} title={edit?.id ? "Editar" : "Nuevo"} wide>
        {edit && <Form s={edit} onClose={() => setEdit(null)} />}
      </Modal>
    </section>
  );
}
