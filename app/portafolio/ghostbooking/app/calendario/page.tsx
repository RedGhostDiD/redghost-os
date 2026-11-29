"use client";

import { Fragment, useMemo, useState } from "react";
import { DIAS_CORTOS, ESTADOS, iniciales, type Reserva } from "../../_lib/data";
import { capital, diaLargo, diaNum, hora, mesNombre } from "../../_lib/fechas";
import { diaSemana, instante, pared, sumarDias, ventanasDelDia, type Semanal } from "../../_lib/motor";
import { Leyenda, PageHead, cuenta, diaDe, useNombres, usePanel, usePanelUI } from "../../_lib/Panel";
import { IcChevL, IcChevR, IcEdit, IcPlus } from "../../_lib/ui";

type Vista = "semana" | "dia";
interface Col { key: string; dia: string; recurso?: string; titulo: React.ReactNode; sub?: string; horario: readonly Semanal[]; hoy: boolean }

const lunes = (d: string) => sumarDias(d, -((diaSemana(d) + 6) % 7));
const abre = (sem: readonly Semanal[], dia: string, h: number) => ventanasDelDia(sem, dia).some((w) => w.inicio < (h + 1) * 60 && w.fin > h * 60);

export default function Calendario() {
  const { data, org, can, role, miembro } = usePanel();
  const ui = usePanelUI();
  const n = useNombres(data);
  const tz = org.tz;
  // the panel renders only on the client (behind <Shell>), so window is safe here
  const [vista, setVista] = useState<Vista>(() => (window.innerWidth < 760 ? "dia" : "semana"));
  const [dia, setDia] = useState(data.hoy);
  const [recurso, setRecurso] = useState(role === "employee" ? miembro?.empleadoId ?? "" : "");
  const [todas, setTodas] = useState(false);

  const recursos = org.modo === "staff"
    ? data.empleados.filter((e) => e.activo && (role !== "employee" || e.id === miembro?.empleadoId)).map((e) => ({ id: e.id, nombre: e.nombre, sub: e.puesto, horario: e.horario }))
    : data.mesas.filter((m) => m.activa).map((m) => ({ id: m.id, nombre: m.nombre, sub: `${m.zona} · ${m.capacidad} personas`, horario: org.horario }));

  const cols: Col[] = vista === "semana"
    ? Array.from({ length: 7 }, (_, i) => sumarDias(lunes(dia), i)).map((d) => ({
        key: d, dia: d, recurso: recurso || undefined, hoy: d === data.hoy,
        horario: recurso ? recursos.find((r) => r.id === recurso)?.horario ?? org.horario : org.horario,
        titulo: <>{DIAS_CORTOS[diaSemana(d)]} {d === data.hoy ? <span className="gbx-today">{diaNum(d)}</span> : diaNum(d)}</>,
      }))
    : recursos.map((r) => ({ key: r.id, dia, recurso: r.id, hoy: false, horario: r.horario, titulo: r.nombre, sub: r.sub }));

  const horas = (() => {
    const ws = cols.flatMap((c) => ventanasDelDia(org.horario, c.dia));
    const ini = ws.length ? Math.floor(Math.min(...ws.map((w) => w.inicio)) / 60) : 9;
    const fin = ws.length ? Math.ceil(Math.max(...ws.map((w) => w.fin)) / 60) : 20;
    return Array.from({ length: Math.max(1, fin - ini) }, (_, i) => ini + i);
  })();

  // bookings bucketed by "day|resource|hour" in the business's own clock
  const celdas = useMemo(() => {
    const m = new Map<string, Reserva[]>();
    for (const r of data.reservas) {
      if (!todas && !cuenta(r.estado)) continue;
      const d = diaDe(r, tz);
      const h = pared(r.desde, tz).h;
      const quien = r.empleadoId ?? r.mesaId ?? "";
      for (const k of new Set([`${d}||${h}`, `${d}|${quien}|${h}`])) { const xs = m.get(k); if (xs) xs.push(r); else m.set(k, [r]); }
    }
    return m;
  }, [data.reservas, todas, tz]);

  const mover = (k: number) => setDia(sumarDias(dia, vista === "semana" ? 7 * k : k));
  const ahoraH = pared(data.ahora, tz).h;
  const titulo = vista === "semana" ? capital(mesNombre(lunes(dia))) : capital(diaLargo(dia));
  const ancho = vista === "semana" ? 116 : 160;
  const plantilla = `88px repeat(${cols.length}, minmax(${ancho}px, 1fr))`;
  const minimo = 88 + cols.length * (ancho + 6) + 12;

  return (
    <section className="gbx-page">
      <PageHead title="Calendario" sub={org.modo === "capacity" ? "Mesas apartadas por hora" : `Citas por ${org.recurso.uno.toLowerCase()}`}>
        {can("reservations.write") && <button type="button" className="gb-btn gb-btn-pri" onClick={() => ui.nueva({ dia: dia < data.hoy ? data.hoy : dia })}><IcPlus /> Nueva reservación</button>}
      </PageHead>
      <div className="gbx-inner">
        <div className="gbx-tool">
          <button type="button" className="gbx-arrow" onClick={() => mover(-1)} aria-label={vista === "semana" ? "Semana anterior" : "Día anterior"}><IcChevL /></button>
          <span className="gbx-when" aria-live="polite">{titulo}</span>
          <button type="button" className="gbx-arrow" onClick={() => mover(1)} aria-label={vista === "semana" ? "Semana siguiente" : "Día siguiente"}><IcChevR /></button>
          {dia !== data.hoy && <button type="button" className="gb-btn gb-btn-sm gb-btn-ghost" onClick={() => setDia(data.hoy)}>Hoy</button>}
          <Leyenda />
          <div className="gbx-tool-r">
            <div className="gbx-seg" role="group" aria-label="Vista">
              <button type="button" aria-pressed={vista === "dia"} onClick={() => setVista("dia")}>Día</button>
              <button type="button" aria-pressed={vista === "semana"} onClick={() => setVista("semana")}>Semana</button>
            </div>
            {vista === "semana" && recursos.length > 1 && (
              <select className="gbx-pick" value={recurso} onChange={(e) => setRecurso(e.target.value)} aria-label={`Filtrar por ${org.recurso.uno.toLowerCase()}`}>
                <option value="">{org.modo === "capacity" ? "Todas las mesas" : `Todo el equipo`}</option>
                {recursos.map((r) => <option key={r.id} value={r.id}>{r.nombre}</option>)}
              </select>
            )}
            <label className="gb-small gb-dim" style={{ display: "inline-flex", alignItems: "center", gap: 8, cursor: "pointer" }}>
              <input type="checkbox" checked={todas} onChange={(e) => setTodas(e.target.checked)} style={{ accentColor: "var(--gb-cyan)" }} /> Ver canceladas
            </label>
          </div>
        </div>

        <div className="gbx-cal-wrap">
          <div className="gbx-cal" style={{ gridTemplateColumns: plantilla, minWidth: minimo }} role="grid" aria-label={`Calendario, ${titulo}`}>
            <div className="gbx-cal-h is-zone" role="columnheader">Hora local</div>
            {cols.map((c) => <div key={c.key} className="gbx-cal-h" role="columnheader"><span>{c.titulo}{c.sub && <small>{c.sub}</small>}</span></div>)}
            {horas.map((h) => (
              fila(h)
            ))}
          </div>
        </div>
      </div>
    </section>
  );

  function fila(h: number) {
    return (
      <Fragment key={h}>
        <div className="gbx-cal-t" role="rowheader">{h > 12 ? `${h - 12} PM` : h === 12 ? "12 PM" : `${h} AM`}</div>
        {cols.map((c) => {
          const xs = celdas.get(`${c.dia}|${c.recurso ?? ""}|${h}`) ?? [];
          const abierto = abre(org.horario, c.dia, h) && abre(c.horario, c.dia, h);
          const inicioCelda = instante(c.dia, h * 60, tz);
          const fin = instante(c.dia, (h + 1) * 60, tz);
          // a long booking (a table held 1 h 45) keeps the next hours of that resource busy
          const sigue = c.recurso && !xs.length
            ? data.reservas.find((r) => (r.empleadoId ?? r.mesaId) === c.recurso && cuenta(r.estado) && r.desde < inicioCelda && r.bloqueaHasta > inicioCelda)
            : undefined;
          const libre = abierto && !sigue && fin > data.ahora && can("reservations.write");
          const ahora = c.dia === data.hoy && h === ahoraH;
          const tope = vista === "dia" ? 3 : 2;
          const mini = xs.length > 1;
          return (
            <div key={c.key} role="gridcell" className={`gbx-cell ${abierto ? "" : "is-closed"} ${xs.length ? "has-items" : ""} ${ahora ? "is-now" : ""}`}>
              {xs.slice(0, tope).map((r) => {
                const tono = ESTADOS[r.estado].tono;
                return (
                  <button key={r.id} type="button" className={`gbx-bk is-${tono} ${mini ? "is-mini" : ""}`} onClick={() => ui.abrir(r.id)}
                    aria-label={`${n.nombre(r)}, ${hora(r.desde, tz)}, ${ESTADOS[r.estado].nombre}`}>
                    <b>{n.nombre(r)}</b>
                    <span>{hora(r.desde, tz)} – {hora(r.hasta, tz)}</span>
                    {!mini && <span>{vista === "semana" && !recurso ? n.recurso(r) : n.servicio(r)}{r.personas > 1 ? ` · ${r.personas} pers.` : ""}</span>}
                    {!mini && (
                      <span className="gbx-bk-foot" aria-hidden="true">
                        <span className="gbx-av is-sm">{iniciales(vista === "semana" && !recurso ? n.recurso(r) : n.nombre(r))}</span>
                        <span className="gbx-bk-edit"><IcEdit /></span>
                      </span>
                    )}
                  </button>
                );
              })}
              {sigue && (
                <button type="button" className={`gbx-bk is-${ESTADOS[sigue.estado].tono} is-mini is-cont`} onClick={() => ui.abrir(sigue.id)} aria-label={`Ocupado por ${n.nombre(sigue)} hasta ${hora(sigue.bloqueaHasta, tz)}`}>
                  <b>{n.nombre(sigue)}</b>
                  <span>Ocupado hasta {hora(sigue.bloqueaHasta, tz)}</span>
                </button>
              )}
                            {xs.length > tope && (
                <button type="button" className="gbx-more" onClick={() => (vista === "semana" ? (setDia(c.dia), setVista("dia")) : ui.abrir(xs[tope].id))}>+{xs.length - tope} más</button>
              )}
              {libre && (
                <button type="button" className="gbx-add" aria-label={`Nueva reservación ${diaLargo(c.dia)} a las ${h}:00`} onClick={() => ui.nueva({ dia: c.dia, min: h * 60, recursoId: org.modo === "staff" ? c.recurso : undefined })}>
                  <IcPlus />
                </button>
              )}
            </div>
          );
        })}
      </Fragment>
    );
  }
}
