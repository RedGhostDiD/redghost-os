"use client";

import Link from "next/link";
import { useMemo, useState, useSyncExternalStore } from "react";
import { BASE, NEGOCIO, OCASIONES, ZONAS } from "./data";
import {
  ESTADOS, MAX_PERSONAS, TOLERANCIA, buscarReserva, crearReserva, deISO, fechaLarga, hora, proximosDias, turnos, useEstado, useMontado,
  type Reserva,
} from "./store";

const PERSONAS = Array.from({ length: MAX_PERSONAS }, (_, i) => i + 1);

function Confirmacion({ folio, otra }: { folio: string; otra: () => void }) {
  const estado = useEstado();
  const r = buscarReserva(estado, folio);
  if (!r) return null;
  return (
    <div className="ma-done" role="status">
      <div className="ma-done-icon">
        <svg viewBox="0 0 24 24" width="30" height="30" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5" /></svg>
      </div>
      <h2 className="ma-h2">¡Recibimos tu solicitud!</h2>
      <p className="ma-lead" style={{ marginInline: "auto" }}>
        {r.estado === "pendiente"
          ? "Tu mesa queda pendiente hasta que la confirmemos. Te escribimos por WhatsApp en menos de una hora (en horario del restaurante)."
          : r.estado === "confirmada"
            ? `Tu mesa está confirmada. Te la guardamos hasta ${TOLERANCIA} minutos después de la hora.`
            : "El restaurante actualizó tu reservación. Si tienes dudas, llámanos."}
      </p>
      <p className="ma-folio" aria-label={`Folio ${r.folio}`}>{r.folio}</p>
      <p className="ma-soft" style={{ fontSize: 13 }}>Guarda tu folio: con él puedes cambiar o cancelar llamando al {NEGOCIO.telefono}.</p>
      <dl>
        <div><dt>Estado</dt><dd><span className={`ma-status ma-status-${r.estado}`}>{ESTADOS[r.estado]}</span></dd></div>
        <div><dt>Día</dt><dd className="ma-cap">{fechaLarga(r.fecha)}</dd></div>
        <div><dt>Hora</dt><dd>{hora(r.hora)}</dd></div>
        <div><dt>Personas</dt><dd>{r.personas}</dd></div>
        <div><dt>Zona</dt><dd>{ZONAS.find((z) => z.id === r.zona)?.nombre}</dd></div>
        <div><dt>A nombre de</dt><dd>{r.nombre}</dd></div>
      </dl>
      <div className="ma-actions" style={{ justifyContent: "center" }}>
        <Link href={`${BASE}/menu`} className="ma-btn ma-btn-main">Ver el menú</Link>
        <button type="button" className="ma-btn ma-btn-ghost" onClick={otra}>Hacer otra reservación</button>
      </div>
      <p className="ma-done-demo">
        Demo: abre el <Link href={`${BASE}/admin`} target="_blank">panel de recepción</Link> y confirma esta reservación; esta pantalla se actualiza sola.
      </p>
    </div>
  );
}

/** Values carried over from the quick booking bar on the home page. */
export interface Prellenado { fecha?: string; hora?: number; personas?: number }

/** Phone typed in the home page bar; kept out of the URL on purpose. */
export const TEL_KEY = "ma-ancla-tel";
const sinCambios = () => () => {};

export default function Reservar({ inicial = {} }: { inicial?: Prellenado }) {
  const montado = useMontado();
  const estado = useEstado();
  const dias = useMemo(() => (montado ? proximosDias().slice(0, 14) : []), [montado]);

  const [fecha, setFecha] = useState(inicial.fecha ?? "");
  const [personas, setPersonas] = useState(inicial.personas ?? 2);
  const [horaSel, setHoraSel] = useState<number | null>(inicial.hora ?? null);
  const [zona, setZona] = useState("indistinto");
  const [nombre, setNombre] = useState("");
  const telGuardado = useSyncExternalStore(sinCambios, () => sessionStorage.getItem(TEL_KEY) ?? "", () => "");
  const [telEditado, setTelefono] = useState<string | null>(null);
  const telefono = telEditado ?? telGuardado;
  const [ocasion, setOcasion] = useState("");
  const [notas, setNotas] = useState("");
  const [error, setError] = useState<{ msg: string; campo?: string } | null>(null);
  const [hecha, setHecha] = useState<Reserva | null>(null);

  const dia = fecha || dias[0] || "";
  const lista = useMemo(() => (dia ? turnos(estado, dia) : []), [estado, dia]);
  const valida = horaSel !== null && lista.some((t) => t.hora === horaSel && t.libres >= personas);
  const horaOk = valida ? horaSel : null;

  if (hecha) return <Confirmacion folio={hecha.folio} otra={() => { setHecha(null); setHoraSel(null); setNotas(""); }} />;

  const enviar = (ev: React.FormEvent) => {
    ev.preventDefault();
    const r = crearReserva({ fecha: dia, hora: horaOk ?? -1, personas, nombre, telefono, zona, ocasion, notas });
    if (r.ok) {
      setError(null);
      setHecha(r.reserva);
      window.scrollTo({ top: 0, behavior: "smooth" });
    } else setError({ msg: r.error, campo: r.campo });
  };

  const comida = lista.filter((t) => t.hora < 15 * 60);
  const tarde = lista.filter((t) => t.hora >= 15 * 60);
  const grupoHoras = (titulo: string, ts: typeof lista) =>
    ts.length > 0 && (
      <div className="ma-times-group">
        <p>{titulo}</p>
        <div className="ma-times">
          {ts.map((t) => {
            const lleno = t.libres < personas;
            return (
              <button key={t.hora} type="button" className="ma-chip" aria-pressed={horaOk === t.hora} disabled={lleno}
                title={lleno ? "Sin lugar para tu grupo" : `${t.libres} lugares libres`} onClick={() => setHoraSel(t.hora)}>
                {hora(t.hora)}
              </button>
            );
          })}
        </div>
      </div>
    );

  return (
    <div className="ma-res">
      <form className="ma-form" onSubmit={enviar} noValidate>
        <div className="ma-step">
          <p className="ma-step-h"><span>1</span>¿Qué día vienen?</p>
          <div className="ma-days" role="group" aria-label="Día">
            {!montado && <p className="ma-soft">Cargando días disponibles…</p>}
            {dias.map((d) => {
              const f = deISO(d);
              return (
                <button key={d} type="button" className="ma-day" aria-pressed={d === dia} onClick={() => { setFecha(d); setHoraSel(null); }}>
                  <small>{f.toLocaleDateString("es-MX", { weekday: "short" }).replace(".", "")}</small>
                  <b>{f.getDate()}</b>
                  <em>{f.toLocaleDateString("es-MX", { month: "short" }).replace(".", "")}</em>
                </button>
              );
            })}
          </div>
          <p className="ma-soft" style={{ fontSize: 13, marginTop: 8 }}>Los lunes cerramos.</p>
        </div>

        <div className="ma-step">
          <p className="ma-step-h"><span>2</span>¿Cuántas personas?</p>
          <div className="ma-people" role="group" aria-label="Personas">
            {PERSONAS.map((n) => (
              <button key={n} type="button" className="ma-chip" aria-pressed={n === personas} onClick={() => setPersonas(n)}>{n}</button>
            ))}
          </div>
          <p className="ma-soft" style={{ fontSize: 13, marginTop: 8 }}>¿Son más de {MAX_PERSONAS}? Llámanos al {NEGOCIO.telefono} y armamos la mesa.</p>
        </div>

        <div className="ma-step">
          <p className="ma-step-h"><span>3</span>¿A qué hora?</p>
          <p className="ma-step-sub">Solo mostramos horas con lugar para {personas} {personas === 1 ? "persona" : "personas"}.</p>
          {montado && lista.length === 0 && <p className="ma-soft">Ya no quedan horarios para este día. Prueba con otro.</p>}
          {grupoHoras("Comida", comida)}
          {grupoHoras("Tarde", tarde)}
          {error?.campo === "hora" && <p className="ma-error" role="alert">{error.msg}</p>}
        </div>

        <div className="ma-step">
          <p className="ma-step-h"><span>4</span>Tus datos</p>
          <div className="ma-fields">
            <div className="ma-field">
              <label htmlFor="ma-nombre">Nombre</label>
              <input id="ma-nombre" className="ma-input" value={nombre} onChange={(e) => setNombre(e.target.value)} autoComplete="name" maxLength={60} aria-invalid={error?.campo === "nombre"} />
            </div>
            <div className="ma-field">
              <label htmlFor="ma-tel">WhatsApp o teléfono</label>
              <input id="ma-tel" className="ma-input" value={telefono} onChange={(e) => setTelefono(e.target.value)} type="tel" inputMode="tel" autoComplete="tel" placeholder="311 123 4567" aria-invalid={error?.campo === "telefono"} />
            </div>
            <div className="ma-field is-wide">
              <span>Zona</span>
              <div className="ma-seg" role="group" aria-label="Zona">
                {ZONAS.map((z) => (
                  <button key={z.id} type="button" className="ma-chip" aria-pressed={zona === z.id} onClick={() => setZona(z.id)}>{z.nombre}</button>
                ))}
              </div>
            </div>
            <div className="ma-field">
              <label htmlFor="ma-ocasion">Ocasión <small>(opcional)</small></label>
              <select id="ma-ocasion" className="ma-input" value={ocasion} onChange={(e) => setOcasion(e.target.value)}>
                <option value="">Ninguna en especial</option>
                {OCASIONES.map((o) => <option key={o}>{o}</option>)}
              </select>
            </div>
            <div className="ma-field">
              <label htmlFor="ma-notas">Notas <small>(opcional)</small></label>
              <input id="ma-notas" className="ma-input" value={notas} onChange={(e) => setNotas(e.target.value)} maxLength={240} placeholder="Silla para bebé, alergias…" />
            </div>
          </div>
        </div>

        {error && error.campo !== "hora" && <p className="ma-error" role="alert">{error.msg}</p>}

        <div className="ma-form-foot">
          <p>Tu solicitud queda pendiente hasta que la confirmemos por WhatsApp. No cobramos anticipo.</p>
          <button type="submit" className="ma-btn ma-btn-main" disabled={!montado}>Solicitar mesa</button>
        </div>
      </form>

      <aside className="ma-summary" aria-label="Resumen">
        <div className="ma-summary-card">
          <p className="ma-label">Tu reservación</p>
          <dl>
            <div><dt>Día</dt><dd className={dia ? "ma-cap" : "is-empty"}>{dia ? fechaLarga(dia) : "—"}</dd></div>
            <div><dt>Hora</dt><dd className={horaOk === null ? "is-empty" : undefined}>{horaOk === null ? "Elige una hora" : hora(horaOk)}</dd></div>
            <div><dt>Personas</dt><dd>{personas}</dd></div>
            <div><dt>Zona</dt><dd>{ZONAS.find((z) => z.id === zona)?.nombre}</dd></div>
          </dl>
        </div>
        <ul className="ma-rules">
          <li>Te guardamos la mesa {TOLERANCIA} minutos después de la hora. Si se te hace tarde, avísanos.</li>
          <li>Si llegas sin reservación también te atendemos: dejamos mesas libres para quien llega.</li>
          <li>Para cambiar o cancelar, llama con tu folio.</li>
        </ul>
      </aside>
    </div>
  );
}
