"use client";

import Link from "next/link";
import { useMemo } from "react";
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { APP, DIAS_CORTOS, ORIGENES, entero, pesos, type Origen } from "../_lib/data";
import { capital, diaLargo, diaNum, fechaLarga, hora } from "../_lib/fechas";
import { diaSemana, sumarDias, ventanasDelDia } from "../_lib/motor";
import { ACCION, PageHead, acciones, cuenta, diaDe, useNombres, usePanel, usePanelUI } from "../_lib/Panel";
import { cambiarEstado, diasDesde } from "../_lib/store";
import { EstadoBadge, IcCalendar, IcChart, IcClock, IcPlus, IcUsers, IcWalk, useAction } from "../_lib/ui";

const CYAN = "#22D3EE";
const minutos = (vs: { inicio: number; fin: number }[]) => vs.reduce((s, v) => s + (v.fin - v.inicio), 0);

export default function Inicio() {
  const { data, org, user, can, role, miembro } = usePanel();
  const ui = usePanelUI();
  const run = useAction();
  const n = useNombres(data);
  const tz = org.tz;

  const k = useMemo(() => {
    const hoy = data.reservas.filter((r) => diaDe(r, tz) === data.hoy);
    const validas = hoy.filter((r) => cuenta(r.estado));
    const porLlegar = validas.filter((r) => (r.estado === "confirmed" || r.estado === "pending") && r.desde > data.ahora).length;
    const ingreso = validas.reduce((s, r) => s + n.ingreso(r), 0);
    const negocio = ventanasDelDia(org.horario, data.hoy);
    const capacidad = org.modo === "capacity"
      ? data.mesas.filter((m) => m.activa).length * minutos(negocio)
      : data.empleados.filter((e) => e.activo && (role !== "employee" || e.id === miembro?.empleadoId))
          .reduce((s, e) => s + Math.max(0, minutos(ventanasDelDia(e.horario, data.hoy)) - minutos(ventanasDelDia(e.descansos, data.hoy))), 0);
    const ocupado = validas.reduce((s, r) => s + (r.hasta - r.desde) / 60_000, 0);
    const pendientes = data.reservas.filter((r) => r.estado === "pending" && r.desde > data.ahora);
    const proximas = data.reservas.filter((r) => r.desde + 15 * 60_000 > data.ahora && ["pending", "confirmed", "checked_in", "in_service"].includes(r.estado)).slice(0, 6);

    const dias = diasDesde(sumarDias(data.hoy, -13), 14);
    const serie = dias.map((d) => ({
      dia: d, label: `${DIAS_CORTOS[diaSemana(d)]} ${diaNum(d)}`,
      total: data.reservas.filter((r) => diaDe(r, tz) === d && cuenta(r.estado)).length,
    }));
    const hace30 = sumarDias(data.hoy, -29);
    const mes = data.reservas.filter((r) => { const d = diaDe(r, tz); return d >= hace30 && d <= data.hoy && cuenta(r.estado); });
    const porServicio = new Map<string, number>();
    const porOrigen = new Map<Origen, number>();
    for (const r of mes) {
      porServicio.set(n.servicio(r), (porServicio.get(n.servicio(r)) ?? 0) + 1);
      porOrigen.set(r.origen, (porOrigen.get(r.origen) ?? 0) + 1);
    }
    const noLlego = data.reservas.filter((r) => { const d = diaDe(r, tz); return d >= hace30 && d <= data.hoy && r.estado === "no_show"; }).length;
    return {
      total: validas.length, porLlegar, ingreso, ocupacion: capacidad ? Math.min(100, Math.round((ocupado / capacidad) * 100)) : 0,
      pendientes, proximas, serie, mes: mes.length, noLlego,
      servicios: [...porServicio].sort((a, b) => b[1] - a[1]).slice(0, 5),
      origenes: [...porOrigen].sort((a, b) => b[1] - a[1]),
    };
  }, [data, org, n, tz, role, miembro]);

  const maxS = Math.max(1, ...k.servicios.map((x) => x[1]));
  const maxO = Math.max(1, ...k.origenes.map((x) => x[1]));
  const kpis = [
    { label: "Reservaciones hoy", value: entero(k.total), sub: `${k.porLlegar} por llegar`, icon: <IcCalendar /> },
    { label: "Ingreso estimado hoy", value: pesos(k.ingreso), sub: org.modo === "capacity" ? `Ticket promedio de ${pesos(org.ticketPersona ?? 0)} por persona` : "Según el precio de cada servicio", icon: <IcChart /> },
    { label: "Ocupación de hoy", value: `${k.ocupacion}%`, sub: org.modo === "capacity" ? "Del tiempo de mesas disponible" : "De las horas del equipo", icon: <IcUsers /> },
    { label: "Por confirmar", value: entero(k.pendientes.length), sub: org.reglas.confirmacion === "manual" ? "Tú apruebas cada solicitud" : "Se confirman solas", icon: <IcClock /> },
  ];

  return (
    <>
      <section className="gbx-page">
        <PageHead title={`Hola, ${user.nombre.split(" ")[0]}`} sub={`${capital(diaLargo(data.hoy))} · ${org.nombre}`}>
          {can("attendance.write") && role !== "employee" && <button type="button" className="gb-btn gb-btn-out" style={{ height: 50, borderRadius: 12 }} onClick={() => ui.sinCita()}><IcWalk /> Llegó sin cita</button>}
          {can("reservations.write") && <button type="button" className="gb-btn gb-btn-pri" onClick={() => ui.nueva()}><IcPlus /> Nueva reservación</button>}
        </PageHead>
        <div className="gbx-kpis">
          {kpis.map((x) => (
            <div key={x.label} className="gbx-kpi">
              <div className="gbx-kpi-top"><span>{x.label}</span><span className="gbx-kpi-ic">{x.icon}</span></div>
              <strong>{x.value}</strong>
              <small>{x.sub}</small>
            </div>
          ))}
        </div>
        <div className="gbx-grid-2">
          <div className="gbx-inner">
            <div className="gbx-inner-h">
              <h2>Reservaciones por día</h2>
              <span className="gb-mute gb-small">Últimos 14 días, sin canceladas</span>
            </div>
            <div className="gbx-chart" role="img" aria-label={`Reservaciones por día en los últimos 14 días. Hoy: ${k.serie.at(-1)?.total ?? 0}.`}>
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={k.serie} margin={{ top: 8, right: 4, bottom: 0, left: -18 }} barCategoryGap="28%">
                  <CartesianGrid vertical={false} stroke="rgba(245,245,245,0.06)" />
                  <XAxis dataKey="label" tickLine={false} axisLine={false} tick={{ fill: "#6f7a86", fontSize: 11 }} interval="preserveStartEnd" minTickGap={8} />
                  <YAxis allowDecimals={false} tickLine={false} axisLine={false} tick={{ fill: "#6f7a86", fontSize: 11 }} />
                  <Tooltip cursor={{ fill: "rgba(245,245,245,0.04)" }} content={({ active, payload }) => {
                    const p = active && payload?.[0]?.payload as { dia: string; total: number } | undefined;
                    return p ? <div className="gbx-tip"><b>{capital(diaLargo(p.dia))}</b><span>{p.total} reservaciones</span></div> : null;
                  }} />
                  <Bar dataKey="total" fill={CYAN} radius={[4, 4, 0, 0]} maxBarSize={28} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
          <div className="gbx-inner">
            <div className="gbx-inner-h">
              <h2>Próximas</h2>
              <Link href={`${APP}/calendario`} className="gb-cyan gb-small" style={{ marginLeft: "auto" }}>Ver calendario</Link>
            </div>
            {k.proximas.length ? (
              <div className="gbx-list">
                {k.proximas.map((r) => {
                  const xs = acciones(r, data.ahora, can).filter((e) => e === "confirmed" || e === "checked_in");
                  return (
                    <div key={r.id} className="gbx-row" role="button" tabIndex={0} onClick={() => ui.abrir(r.id)} onKeyDown={(e) => e.key === "Enter" && ui.abrir(r.id)}>
                      <span className="gbx-row-t">{hora(r.desde, tz)}{diaDe(r, tz) !== data.hoy && <small>{fechaLarga(r.desde, tz).split(",")[0]}</small>}</span>
                      <span><b>{n.nombre(r)}</b><span>{n.servicio(r)} · {n.recurso(r)}{r.personas > 1 ? ` · ${r.personas} personas` : ""}</span></span>
                      <span className="gbx-row-actions">
                        {xs.length ? xs.map((e) => (
                          <button key={e} type="button" className="gb-btn gb-btn-sm gb-btn-ok" onClick={(ev) => { ev.stopPropagation(); run(() => cambiarEstado(r.id, e), e === "confirmed" ? "Reservación confirmada." : "Llegada registrada."); }}>{ACCION[e]}</button>
                        )) : <EstadoBadge estado={r.estado} />}
                      </span>
                    </div>
                  );
                })}
              </div>
            ) : <div className="gbx-empty-sm">No hay más reservaciones por ahora.</div>}
          </div>
        </div>
        <div className="gbx-grid-2 is-even">
          <div className="gbx-inner">
            <div className="gbx-inner-h"><h2>{org.modo === "capacity" ? "Zonas más pedidas" : "Servicios más pedidos"}</h2><span className="gb-mute gb-small">Últimos 30 días · {entero(k.mes)} reservaciones</span></div>
            <div className="gbx-hbar">
              {k.servicios.map(([nombre, v]) => (
                <div key={nombre} className="gbx-hbar-row">
                  <div><span>{nombre}</span><span>{entero(v)}</span></div>
                  <div className="gbx-hbar-track"><i style={{ width: `${(v / maxS) * 100}%` }} /></div>
                </div>
              ))}
            </div>
          </div>
          <div className="gbx-inner">
            <div className="gbx-inner-h"><h2>Cómo llegan</h2><span className="gb-mute gb-small">{k.noLlego} no llegaron en 30 días</span></div>
            <div className="gbx-hbar">
              {k.origenes.map(([o, v]) => (
                <div key={o} className="gbx-hbar-row">
                  <div><span>{ORIGENES[o]}</span><span>{Math.round((v / Math.max(1, k.mes)) * 100)}%</span></div>
                  <div className="gbx-hbar-track"><i style={{ width: `${(v / maxO) * 100}%` }} /></div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
