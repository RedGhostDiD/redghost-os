"use client";

import { useMemo, useState } from "react";
import { ESTADOS, ORIGENES, entero, telefonoBonito, type Estado } from "../../_lib/data";
import { fechaCorta, hora } from "../../_lib/fechas";
import { sumarDias } from "../../_lib/motor";
import { PageHead, diaDe, useNombres, usePanel, usePanelUI } from "../../_lib/Panel";
import { EstadoBadge, IcDownload, IcPlus } from "../../_lib/ui";

type Rango = "hoy" | "proximas" | "7" | "30" | "todo";
const RANGOS: Record<Rango, string> = { hoy: "Hoy", proximas: "Próximas", "7": "Últimos 7 días", "30": "Últimos 30 días", todo: "Todo el historial" };
const TOPE = 150;

export default function Reservaciones() {
  const { data, org, can } = usePanel();
  const ui = usePanelUI();
  const n = useNombres(data);
  const tz = org.tz;
  const [q, setQ] = useState("");
  const [estado, setEstado] = useState<Estado | "" | "por_confirmar">("");
  const [rango, setRango] = useState<Rango>("proximas");
  const [recurso, setRecurso] = useState("");

  const lista = useMemo(() => {
    const t = q.trim().toLowerCase();
    const dig = t.replace(/\D/g, "");
    const desde = rango === "7" ? sumarDias(data.hoy, -6) : rango === "30" ? sumarDias(data.hoy, -29) : null;
    const xs = data.reservas.filter((r) => {
      const d = diaDe(r, tz);
      if (rango === "hoy" && d !== data.hoy) return false;
      if (rango === "proximas" && r.hasta < data.ahora) return false;
      if (desde && (d < desde || d > data.hoy)) return false;
      if (estado === "por_confirmar" ? r.estado !== "pending" : estado && r.estado !== estado) return false;
      if (recurso && (r.empleadoId ?? r.mesaId) !== recurso) return false;
      if (t) {
        const c = n.cliente(r);
        if (!(r.folio.toLowerCase().includes(t) || c?.nombre.toLowerCase().includes(t) || (dig.length >= 4 && c?.telefono.includes(dig)))) return false;
      }
      return true;
    });
    return rango === "proximas" || rango === "hoy" ? xs : [...xs].reverse();
  }, [data, q, estado, rango, recurso, n, tz]);

  const csv = () => {
    const filas = [["Folio", "Cliente", "Teléfono", org.modo === "capacity" ? "Zona" : "Servicio", org.recurso.uno, "Personas", "Fecha", "Hora", "Origen", "Estado"],
      ...lista.map((r) => { const c = n.cliente(r); return [r.folio, c?.nombre ?? "", c?.telefono ?? "", n.servicio(r), n.recurso(r), String(r.personas), diaDe(r, tz), hora(r.desde, tz), ORIGENES[r.origen], ESTADOS[r.estado].nombre]; })];
    // names come from the public form: neutralize spreadsheet formulas (=, +, -, @)
    const celda = (x: string) => `"${(/^[=+\-@\t\r]/.test(x) ? `'${x}` : x).replace(/"/g, '""')}"`;
    const texto = "﻿" + filas.map((f) => f.map(celda).join(",")).join("\n");
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([texto], { type: "text/csv;charset=utf-8" }));
    a.download = `reservaciones-${org.slug}-${data.hoy}.csv`;
    a.click();
    URL.revokeObjectURL(a.href);
  };
  const recursos = org.modo === "staff" ? data.empleados : data.mesas;

  return (
    <section className="gbx-page">
      <PageHead title="Reservaciones" sub={`${entero(lista.length)} ${lista.length === 1 ? "resultado" : "resultados"} · ${RANGOS[rango].toLowerCase()}`}>
        <button type="button" className="gb-btn gb-btn-out" style={{ height: 50, borderRadius: 12 }} onClick={csv} disabled={!lista.length}><IcDownload /> Descargar CSV</button>
        {can("reservations.write") && <button type="button" className="gb-btn gb-btn-pri" onClick={() => ui.nueva()}><IcPlus /> Nueva reservación</button>}
      </PageHead>
      <div className="gbx-inner">
        <div className="gbx-filters">
          <input className="gb-input" type="search" placeholder="Buscar por folio, nombre o teléfono" aria-label="Buscar" value={q} onChange={(e) => setQ(e.target.value)} />
          <select className="gb-select" value={rango} onChange={(e) => setRango(e.target.value as Rango)} aria-label="Periodo">
            {Object.entries(RANGOS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
          </select>
          <select className="gb-select" value={estado} onChange={(e) => setEstado(e.target.value as Estado | "")} aria-label="Estado">
            <option value="">Todos los estados</option>
            <option value="por_confirmar">Por confirmar</option>
            {(Object.keys(ESTADOS) as Estado[]).filter((k) => k !== "pending").map((k) => <option key={k} value={k}>{ESTADOS[k].nombre}</option>)}
          </select>
          {recursos.length > 1 && (
            <select className="gb-select" value={recurso} onChange={(e) => setRecurso(e.target.value)} aria-label={org.recurso.uno}>
              <option value="">{org.modo === "capacity" ? "Todas las mesas" : "Todo el equipo"}</option>
              {recursos.map((x) => <option key={x.id} value={x.id}>{x.nombre}</option>)}
            </select>
          )}
        </div>
        {lista.length ? (
          <div className="gbx-table-wrap">
            <table className="gbx-table">
              <thead>
                <tr><th>Folio</th><th>Cliente</th><th>{org.modo === "capacity" ? "Zona" : "Servicio"}</th><th>{org.recurso.uno}</th><th>Fecha</th><th>Origen</th><th>Estado</th></tr>
              </thead>
              <tbody>
                {lista.slice(0, TOPE).map((r) => {
                  const c = n.cliente(r);
                  return (
                    <tr key={r.id} onClick={() => ui.abrir(r.id)} tabIndex={0} onKeyDown={(e) => e.key === "Enter" && ui.abrir(r.id)}>
                      <td className="gbx-mono">{r.folio}</td>
                      <td><b>{c?.nombre ?? "Cliente"}</b>{c?.telefono && <small>{telefonoBonito(c.telefono)}</small>}</td>
                      <td>{n.servicio(r)}{r.personas > 1 && <small>{r.personas} personas</small>}</td>
                      <td>{n.recurso(r)}</td>
                      <td><span className="gbx-mono">{hora(r.desde, tz)}</span><small>{fechaCorta(r.desde, tz)}</small></td>
                      <td className="gb-dim">{ORIGENES[r.origen]}</td>
                      <td><EstadoBadge estado={r.estado} /></td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        ) : <div className="gbx-empty-sm">No hay reservaciones con esos filtros.</div>}
        {lista.length > TOPE && <p className="gb-small gb-mute">Se muestran las primeras {TOPE} de {entero(lista.length)}. Afina los filtros o descarga el CSV para verlas todas.</p>}
      </div>
    </section>
  );
}
