"use client";

import { useMemo } from "react";
import { ESTADOS, type Estado, type Reserva } from "../../_lib/data";
import { capital, diaLargo, hora, relativo } from "../../_lib/fechas";
import { ACCION, PageHead, acciones, diaDe, useNombres, usePanel, usePanelUI } from "../../_lib/Panel";
import { cambiarEstado } from "../../_lib/store";
import { Empty, EstadoBadge, IcDoor, IcPlus, IcWalk, useAction } from "../../_lib/ui";

const BOTON: Partial<Record<Estado, string>> = { confirmed: "gb-btn-ok", checked_in: "gb-btn-ok", in_service: "gb-btn-pri", completed: "gb-btn-out", no_show: "gb-btn-danger" };

export default function Recepcion() {
  const { data, org, can } = usePanel();
  const ui = usePanelUI();
  const run = useAction();
  const n = useNombres(data);
  const tz = org.tz;

  const g = useMemo(() => {
    const hoy = data.reservas.filter((r) => diaDe(r, tz) === data.hoy);
    return {
      llegar: hoy.filter((r) => r.estado === "pending" || r.estado === "confirmed"),
      dentro: hoy.filter((r) => r.estado === "checked_in" || r.estado === "in_service"),
      fuera: hoy.filter((r) => r.estado === "completed" || r.estado === "no_show" || r.estado === "cancelled" || r.estado === "expired").reverse(),
    };
  }, [data, tz]);

  const fila = (r: Reserva) => {
    const xs = acciones(r, data.ahora, can).filter((e) => e !== "cancelled");
    const tarde = (r.estado === "confirmed" || r.estado === "pending") && r.desde < data.ahora;
    return (
      <div key={r.id} className="gbx-row" role="button" tabIndex={0} onClick={() => ui.abrir(r.id)} onKeyDown={(e) => e.key === "Enter" && ui.abrir(r.id)}>
        <span className="gbx-row-t">{hora(r.desde, tz)}<small className={tarde ? "gb-orange" : undefined}>{relativo(r.desde, data.ahora)}</small></span>
        <span>
          <b>{n.nombre(r)}</b>
          <span>{n.servicio(r)} · {n.recurso(r)}{r.personas > 1 ? ` · ${r.personas} personas` : ""}{r.origen === "walk_in" ? " · sin cita" : ""}</span>
        </span>
        <span className="gbx-row-actions">
          {xs.length ? xs.map((e) => (
            <button key={e} type="button" className={`gb-btn gb-btn-sm ${BOTON[e] ?? ""}`} onClick={(ev) => { ev.stopPropagation(); run(() => cambiarEstado(r.id, e), `${n.nombre(r).split(" ")[0]}: ${ESTADOS[e].nombre.toLowerCase()}.`); }}>{ACCION[e]}</button>
          )) : <EstadoBadge estado={r.estado} />}
        </span>
      </div>
    );
  };

  const bloque = (titulo: string, xs: Reserva[], vacio: string) => (
    <div className="gbx-inner">
      <div className="gbx-inner-h"><h2>{titulo}</h2><span className="gb-badge is-gray">{xs.length}</span></div>
      {xs.length ? <div className="gbx-list">{xs.map(fila)}</div> : <div className="gbx-empty-sm">{vacio}</div>}
    </div>
  );

  return (
    <section className="gbx-page">
      <PageHead title="Recepción" sub={`${capital(diaLargo(data.hoy))} · ${g.llegar.length} por llegar, ${g.dentro.length} en el local`}>
        <button type="button" className="gb-btn gb-btn-out" style={{ height: 50, borderRadius: 12 }} onClick={() => ui.sinCita()}><IcWalk /> Llegó sin cita</button>
        {can("reservations.write") && <button type="button" className="gb-btn gb-btn-pri" onClick={() => ui.nueva()}><IcPlus /> Nueva reservación</button>}
      </PageHead>
      {g.llegar.length + g.dentro.length + g.fuera.length === 0 ? (
        <Empty title="Hoy no hay reservaciones" icon={<IcDoor />}>{org.nombre} no tiene citas para hoy. Si alguien llega, regístralo con «Llegó sin cita».</Empty>
      ) : (
        <>
          <div className="gbx-grid-2 is-even">
            {bloque("Por llegar", g.llegar, "Ya llegaron todos los de hoy.")}
            {bloque("En el local", g.dentro, "No hay nadie en este momento.")}
          </div>
          {bloque("Ya se fueron", g.fuera, "Todavía no termina ninguna visita.")}
        </>
      )}
    </section>
  );
}
