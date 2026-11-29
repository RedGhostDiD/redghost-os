"use client";

// The public booking page of one business. It only talks to the public API of
// the store (catalog + free times + create/lookup/cancel), never to customer data.
import Image from "next/image";
import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { BASE, DIAS, duracion, ESTADOS, pesos, telefonoBonito, type Org, type Servicio } from "./data";
import { capital, diaLargo, diaNum, fechaLarga, hora } from "./fechas";
import { diaSemana, etiqueta, sumarDias, type Horario } from "./motor";
import { buscarReserva, cancelarPublico, reservarPublico, usePublico, type Comprobante, type ReservaPublica } from "./store";
import { Field, IcAlert, IcArrowL, IcArrowR, IcCalendar, IcCheck, IcChevL, IcChevR, IcClock, IcPhone, IcPin, IcSearch, IcUser, IcUsers, Mark, Modal, useAction } from "./ui";

type Paso = "servicio" | "persona" | "hora" | "datos" | "listo";
const DIAS_VISIBLES = 14;

function abiertoHoy(org: Org, dia: string) {
  const ws = org.horario.filter((v) => v.dia === diaSemana(dia));
  return ws.length ? ws.map((v) => `${etiqueta(v.inicio)} – ${etiqueta(v.fin)}`).join(", ") : null;
}
function horarioSemanal(org: Org) {
  return [1, 2, 3, 4, 5, 6, 0].map((d) => {
    const ws = org.horario.filter((v) => v.dia === d);
    return { dia: DIAS[d], horas: ws.length ? ws.map((v) => `${etiqueta(v.inicio)} – ${etiqueta(v.fin)}`).join(", ") : "Cerrado" };
  });
}

/** One-event .ics so the customer can save the booking in their own calendar. */
function descargarIcs(org: Org, c: Comprobante) {
  const z = (ms: number) => new Date(ms).toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
  const esc = (s: string) => s.replace(/[,;\\]/g, (m) => `\\${m}`);
  const ics = [
    "BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//GhostBooking//ES", "BEGIN:VEVENT",
    `UID:${c.folio}@ghostbooking.demo`, `DTSTAMP:${z(Date.now())}`, `DTSTART:${z(c.desde)}`, `DTEND:${z(c.hasta)}`,
    `SUMMARY:${esc(`${c.servicio} · ${org.nombre}`)}`, `LOCATION:${esc(org.direccion)}`, `DESCRIPTION:${esc(`Folio ${c.folio}`)}`,
    "END:VEVENT", "END:VCALENDAR",
  ].join("\r\n");
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([ics], { type: "text/calendar" }));
  a.download = `${c.folio}.ics`;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}

export function Reservar({ slug }: { slug: string }) {
  const p = usePublico(slug);
  const run = useAction();
  const [paso, setPaso] = useState<Paso>("servicio");
  const [servicioId, setServicioId] = useState<string>();
  const [empleadoId, setEmpleadoId] = useState<string | null>(null);
  const [personas, setPersonas] = useState(2);
  const [diaElegido, setDia] = useState<string>();
  const [inicio, setInicio] = useState(0);
  const [slot, setSlot] = useState<Horario>();
  const [form, setForm] = useState({ nombre: "", telefono: "", email: "", notas: "" });
  const [errs, setErrs] = useState<Record<string, string>>({});
  const [aviso, setAviso] = useState<string>();
  const [enviando, setEnviando] = useState(false);
  const [hecho, setHecho] = useState<Comprobante>();
  const [buscar, setBuscar] = useState(false);
  const topRef = useRef<HTMLDivElement>(null);

  const org = p.org;
  const capacity = org?.modo === "capacity";
  const servicio = p.servicios.find((s) => s.id === servicioId);
  const hoy = p.hoy;
  const dias = useMemo(() => (hoy ? Array.from({ length: Math.min(org!.reglas.diasMax + 1, 45) }, (_, i) => sumarDias(hoy, i)) : []), [hoy, org]);

  const pedido = (d: string) => ({ servicioId: servicioId!, dia: d, empleadoId, personas: capacity ? personas : 1 });
  const visibles = dias.slice(inicio, inicio + DIAS_VISIBLES);
  const clave = visibles.join();
  const cuenta = useMemo(() => {
    if (!servicioId) return new Map<string, number>();
    return new Map(visibles.map((d) => [d, p.horarios(pedido(d)).length]));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [servicioId, empleadoId, personas, clave, p]);
  // the chosen day, or the first one with room when the choice has none
  const primero = [...cuenta.entries()].find(([, n]) => n > 0)?.[0];
  const dia = cuenta.size && (!diaElegido || !cuenta.get(diaElegido)) ? primero ?? diaElegido : diaElegido;
  const slots = dia && servicioId ? p.horarios(pedido(dia)) : [];

  useEffect(() => { topRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }); }, [paso]);

  if (!p.ready) return <div className="gbp gbp-cargando" aria-busy="true"><Mark /></div>;
  if (!org) {
    return (
      <div className="gbp gbp-nada">
        <Mark />
        <h1>No encontramos este negocio</h1>
        <p>Revisa la liga o vuelve a GhostBooking.</p>
        <Link href={BASE} className="gb-btn gb-btn-pri">Ir a GhostBooking</Link>
      </div>
    );
  }

  const tema = org.tema;
  const estilo = {
    "--p-bg": tema.fondo, "--p-s": tema.superficie, "--p-text": tema.texto, "--p-dim": tema.tenue,
    "--p-acc": tema.acento, "--p-on": tema.sobreAcento,
    "--p-line": tema.claro ? "rgba(16, 32, 48, 0.12)" : "rgba(240, 237, 231, 0.12)",
    "--p-soft": tema.claro ? "rgba(16, 32, 48, 0.04)" : "rgba(240, 237, 231, 0.05)",
  } as React.CSSProperties;

  const empleadosDe = (s?: Servicio) => p.empleados.filter((e) => !s?.empleados?.length || s.empleados.includes(e.id));
  const recurso = capacity ? null : empleadoId ? p.empleados.find((e) => e.id === empleadoId) : null;
  const pasos: { id: Paso; label: string }[] = capacity
    ? [{ id: "servicio", label: "Mesa" }, { id: "hora", label: "Fecha y hora" }, { id: "datos", label: "Tus datos" }]
    : [{ id: "servicio", label: "Servicio" }, { id: "persona", label: org.recurso.uno }, { id: "hora", label: "Fecha y hora" }, { id: "datos", label: "Tus datos" }];
  const idx = pasos.findIndex((x) => x.id === paso);

  const elegirServicio = (s: Servicio) => {
    setServicioId(s.id);
    setSlot(undefined);
    if (!capacity) {
      if (empleadoId && !empleadosDe(s).some((e) => e.id === empleadoId)) setEmpleadoId(null);
      setPaso(empleadosDe(s).length > 1 ? "persona" : "hora");
    }
  };
  const atras = () => setPaso(idx > 0 ? pasos[idx - 1].id : "servicio");

  const enviar = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!slot || !servicio) return;
    setEnviando(true);
    setAviso(undefined);
    const r = await run(() => reservarPublico(slug, { servicioId: servicio.id, empleadoId, desde: slot.desde, personas: capacity ? personas : 1, ...form }));
    setEnviando(false);
    if (r.ok) { setHecho(r.value); setPaso("listo"); return; }
    setErrs(r.fields ?? {});
    if (r.code === "slot_taken" || r.code === "outside_hours") {
      setSlot(undefined);
      setAviso("Alguien acaba de reservar ese horario. Te mostramos los que siguen libres.");
      setPaso("hora");
    }
  };

  const nuevo = () => {
    setHecho(undefined); setSlot(undefined); setServicioId(undefined); setEmpleadoId(null); setPaso("servicio");
  };

  return (
    <div className={`gbp ${tema.claro ? "is-light" : "is-dark"} gbp-f-${tema.fuente}`} style={estilo}>
      <div className="gbp-demo" role="note">
        <span>Negocio ficticio de prueba · reservaciones con <Link href={BASE}>GhostBooking</Link></span>
      </div>

      <header className={`gbp-hero ${tema.foto ? "has-photo" : ""}`} style={tema.foto ? { backgroundImage: `url(${tema.foto})` } : undefined}>
        <div className="gbp-hero-in">
          <h1 className="gbp-title">{org.nombre}</h1>
          {org.descripcion && <p className="gbp-desc">{org.descripcion}</p>}
          <ul className="gbp-meta">
            <li><IcPin />{org.direccion}</li>
            <li><IcClock />{abiertoHoy(org, hoy) ? <>Hoy {abiertoHoy(org, hoy)}</> : "Hoy cerrado"}</li>
            {org.telefono && <li><IcPhone />{telefonoBonito(org.telefono)}</li>}
          </ul>
        </div>
      </header>

      <div className="gbp-body" ref={topRef}>
        <main className="gbp-main">
          {paso !== "listo" && (
            <ol className="gbp-steps" aria-label="Pasos de la reservación">
              {pasos.map((x, i) => (
                <li key={x.id} className={i < idx ? "is-done" : i === idx ? "is-on" : ""} aria-current={i === idx ? "step" : undefined}>
                  <span>{i < idx ? <IcCheck /> : i + 1}</span>{x.label}
                </li>
              ))}
            </ol>
          )}

          {paso === "servicio" && (
            <section className="gbp-sec" aria-labelledby="t-serv">
              <h2 id="t-serv" className="gbp-h2">{capacity ? "¿Cuántos son y dónde quieren sentarse?" : "¿Qué servicio quieres?"}</h2>
              {capacity && (
                <div className="gbp-party">
                  <span id="l-pers">Personas</span>
                  <div className="gbp-stepper" role="group" aria-labelledby="l-pers">
                    <button type="button" onClick={() => setPersonas((n) => Math.max(1, n - 1))} disabled={personas <= 1} aria-label="Una persona menos">−</button>
                    <output aria-live="polite">{personas}</output>
                    <button type="button" onClick={() => setPersonas((n) => Math.min(org.reglas.maxPersonas, n + 1))} disabled={personas >= org.reglas.maxPersonas} aria-label="Una persona más">+</button>
                  </div>
                  <small>Grupos de más de {org.reglas.maxPersonas}: llámanos.</small>
                </div>
              )}
              <div className="gbp-list">
                {p.servicios.map((s) => (
                  <button key={s.id} type="button" className={`gbp-opt ${servicioId === s.id ? "is-on" : ""}`} onClick={() => { elegirServicio(s); if (capacity) setPaso("hora"); }}>
                    <span className="gbp-opt-main">
                      <b>{s.nombre}</b>
                      <small>{s.descripcion}</small>
                    </span>
                    <span className="gbp-opt-side">
                      {s.precio > 0 && <b>{pesos(s.precio)}</b>}
                      <small>{capacity ? "Elegir" : duracion(s.minutos)}</small>
                    </span>
                  </button>
                ))}
              </div>
            </section>
          )}

          {paso === "persona" && servicio && (
            <section className="gbp-sec" aria-labelledby="t-pers">
              <h2 id="t-pers" className="gbp-h2">¿Con quién?</h2>
              <div className="gbp-people">
                <button type="button" className={`gbp-person ${empleadoId === null ? "is-on" : ""}`} onClick={() => { setEmpleadoId(null); setPaso("hora"); }}>
                  <span className="gbp-avatar is-any"><IcUsers /></span>
                  <b>El que esté libre</b>
                  <small>Más horarios disponibles</small>
                </button>
                {empleadosDe(servicio).map((e) => (
                  <button key={e.id} type="button" className={`gbp-person ${empleadoId === e.id ? "is-on" : ""}`} onClick={() => { setEmpleadoId(e.id); setPaso("hora"); }}>
                    <span className="gbp-avatar">{e.foto ? <Image src={e.foto} alt="" width={96} height={96} /> : <IcUser />}</span>
                    <b>{e.nombre}</b>
                    <small>{e.puesto}</small>
                  </button>
                ))}
              </div>
              <button type="button" className="gbp-back" onClick={atras}><IcArrowL /> Cambiar servicio</button>
            </section>
          )}

          {paso === "hora" && servicio && (
            <section className="gbp-sec" aria-labelledby="t-hora">
              <h2 id="t-hora" className="gbp-h2">Elige día y hora</h2>
              {aviso && <div className="gbp-alert" role="alert"><IcAlert />{aviso}</div>}
              <div className="gbp-days-wrap">
                <button type="button" className="gbp-days-nav" onClick={() => setInicio((i) => Math.max(0, i - 7))} disabled={inicio === 0} aria-label="Días anteriores"><IcChevL /></button>
                <div className="gbp-days" role="listbox" aria-label="Día">
                  {visibles.map((d) => {
                    const n = cuenta.get(d) ?? 0;
                    return (
                      <button key={d} type="button" role="option" aria-selected={dia === d} className={`gbp-day ${dia === d ? "is-on" : ""}`} disabled={!n} onClick={() => { setDia(d); setSlot(undefined); }}>
                        <small>{d === hoy ? "Hoy" : DIAS[diaSemana(d)].slice(0, 3)}</small>
                        <b>{diaNum(d)}</b>
                        <i>{n ? `${n} libres` : abiertoHoy(org, d) ? "Lleno" : "Cerrado"}</i>
                      </button>
                    );
                  })}
                </div>
                <button type="button" className="gbp-days-nav" onClick={() => setInicio((i) => Math.min(dias.length - DIAS_VISIBLES, i + 7))} disabled={inicio + DIAS_VISIBLES >= dias.length} aria-label="Días siguientes"><IcChevR /></button>
              </div>
              {dia && (
                <>
                  <p className="gbp-dayname">{capital(diaLargo(dia))}</p>
                  {slots.length ? (
                    [["Mañana", (m: number) => m < 720], ["Tarde", (m: number) => m >= 720 && m < 1080], ["Noche", (m: number) => m >= 1080]].map(([t, f]) => {
                      const xs = slots.filter((h) => (f as (m: number) => boolean)(h.min));
                      return xs.length ? (
                        <div key={t as string} className="gbp-slot-group">
                          <h3>{t as string}</h3>
                          <div className="gbp-slots">
                            {xs.map((h) => (
                              <button key={h.desde} type="button" className={`gbp-slot ${slot?.desde === h.desde ? "is-on" : ""}`} aria-pressed={slot?.desde === h.desde} onClick={() => { setSlot(h); setAviso(undefined); }}>{h.hora}</button>
                            ))}
                          </div>
                        </div>
                      ) : null;
                    })
                  ) : (
                    <p className="gbp-muted">Ya no quedan horarios este día. Prueba otro.</p>
                  )}
                </>
              )}
              <div className="gbp-nav">
                <button type="button" className="gbp-back" onClick={atras}><IcArrowL /> Atrás</button>
                <button type="button" className="gbp-btn" disabled={!slot} onClick={() => setPaso("datos")}>Continuar <IcArrowR /></button>
              </div>
            </section>
          )}

          {paso === "datos" && servicio && slot && (
            <section className="gbp-sec" aria-labelledby="t-datos">
              <h2 id="t-datos" className="gbp-h2">Tus datos</h2>
              <p className="gbp-muted">Los usamos solo para tu reservación. No necesitas crear cuenta.</p>
              <form className="gbp-form" noValidate onSubmit={enviar}>
                <Field label="Nombre completo" error={errs.nombre}>
                  <input className="gbp-input" autoComplete="name" value={form.nombre} onChange={(e) => { setForm({ ...form, nombre: e.target.value }); setErrs({ ...errs, nombre: "" }); }} aria-invalid={!!errs.nombre} required />
                </Field>
                <Field label="Teléfono (WhatsApp)" error={errs.telefono} hint="10 dígitos. Te buscamos aquí si hay algún cambio.">
                  <input className="gbp-input" type="tel" inputMode="tel" autoComplete="tel-national" placeholder="311 123 4567" value={form.telefono} onChange={(e) => { setForm({ ...form, telefono: e.target.value }); setErrs({ ...errs, telefono: "" }); }} aria-invalid={!!errs.telefono} required />
                </Field>
                <Field label="Correo (opcional)" error={errs.email} hint="Para enviarte la confirmación y el recordatorio.">
                  <input className="gbp-input" type="email" autoComplete="email" value={form.email} onChange={(e) => { setForm({ ...form, email: e.target.value }); setErrs({ ...errs, email: "" }); }} aria-invalid={!!errs.email} />
                </Field>
                <Field label={capacity ? "¿Algo que debamos saber? (opcional)" : "Notas para tu cita (opcional)"}>
                  <textarea className="gbp-input gbp-textarea" maxLength={300} placeholder={capacity ? "Cumpleaños, silla para bebé, alergias…" : ""} value={form.notas} onChange={(e) => setForm({ ...form, notas: e.target.value })} />
                </Field>
                <p className="gbp-muted gbp-small">Puedes cancelar sin costo hasta {org.reglas.cancelarHoras} h antes. {org.reglas.confirmacion === "manual" ? "El negocio confirmará tu reservación." : "Tu lugar queda confirmado al instante."}</p>
                <div className="gbp-nav">
                  <button type="button" className="gbp-back" onClick={atras}><IcArrowL /> Atrás</button>
                  <button className="gbp-btn" disabled={enviando}>{enviando ? "Reservando…" : org.reglas.confirmacion === "manual" ? "Enviar solicitud" : "Confirmar reservación"}</button>
                </div>
              </form>
            </section>
          )}

          {paso === "listo" && hecho && (
            <section className="gbp-sec gbp-done" aria-labelledby="t-listo">
              <span className={`gbp-done-ic ${hecho.estado === "pending" ? "is-wait" : ""}`}>{hecho.estado === "pending" ? <IcClock /> : <IcCheck />}</span>
              <h2 id="t-listo" className="gbp-h2">{hecho.estado === "pending" ? "Recibimos tu solicitud" : "¡Listo, te esperamos!"}</h2>
              <p className="gbp-muted">
                {hecho.estado === "pending"
                  ? `${org.nombre} confirmará tu ${capacity ? "mesa" : "cita"} pronto. Guarda tu folio para consultarla.`
                  : "Tu reservación está confirmada. Guarda tu folio por si necesitas consultarla o cancelarla."}
              </p>
              <div className="gbp-ticket">
                <div className="gbp-ticket-top">
                  <span>Folio</span>
                  <b className="gbp-folio">{hecho.folio}</b>
                  <span className={`gbp-pill ${hecho.estado === "pending" ? "is-wait" : "is-ok"}`}>{ESTADOS[hecho.estado].nombre}</span>
                </div>
                <dl>
                  <div><dt>{capacity ? "Reservación" : "Servicio"}</dt><dd>{hecho.servicio}{capacity ? ` · ${hecho.personas} ${hecho.personas === 1 ? "persona" : "personas"}` : ""}</dd></div>
                  <div><dt>Fecha</dt><dd>{capital(fechaLarga(hecho.desde, org.tz))}</dd></div>
                  <div><dt>Hora</dt><dd>{hora(hecho.desde, org.tz)}</dd></div>
                  <div><dt>{capacity ? "Mesa" : "Te atiende"}</dt><dd>{hecho.recurso}</dd></div>
                  <div><dt>Dirección</dt><dd>{org.direccion}</dd></div>
                </dl>
              </div>
              <div className="gbp-actions">
                <button type="button" className="gbp-btn" onClick={() => descargarIcs(org, hecho)}><IcCalendar /> Guardar en mi calendario</button>
                <button type="button" className="gbp-btn is-ghost" onClick={nuevo}>Hacer otra reservación</button>
              </div>
              <p className="gbp-muted gbp-small">¿Te equivocaste? Usa «Consultar o cancelar» con tu folio y tu teléfono.</p>
              <div className="gbp-panelhint">
                <Mark />
                <span>Así lo ve el negocio: entra al panel como <b>recepción</b> y busca tu folio.</span>
                <Link href={`${BASE}/entrar`}>Ir al panel <IcArrowR /></Link>
              </div>
            </section>
          )}
        </main>

        <aside className="gbp-aside">
          {paso !== "listo" && servicio && (
            <div className="gbp-card gbp-summary">
              <h2>Tu reservación</h2>
              <dl>
                <div><dt>{capacity ? "Zona" : "Servicio"}</dt><dd>{servicio.nombre}{servicio.precio > 0 && <span>{pesos(servicio.precio)}</span>}</dd></div>
                {capacity ? <div><dt>Personas</dt><dd>{personas}</dd></div> : <div><dt>{org.recurso.uno}</dt><dd>{recurso?.nombre ?? "El que esté libre"}</dd></div>}
                {!capacity && <div><dt>Duración</dt><dd>{duracion(servicio.minutos)}</dd></div>}
                {slot && <div><dt>Cuándo</dt><dd>{capital(fechaLarga(slot.desde, org.tz))}, {hora(slot.desde, org.tz)}</dd></div>}
              </dl>
            </div>
          )}
          <div className="gbp-card">
            <h2>Horario</h2>
            <ul className="gbp-hours">
              {horarioSemanal(org).map((h) => <li key={h.dia} className={h.dia === DIAS[diaSemana(hoy)] ? "is-today" : ""}><span>{h.dia}</span><span>{h.horas}</span></li>)}
            </ul>
          </div>
          <button type="button" className="gbp-card gbp-lookup" onClick={() => setBuscar(true)}>
            <IcSearch />
            <span><b>¿Ya tienes reservación?</b><small>Consulta o cancela con tu folio</small></span>
            <IcChevR />
          </button>
        </aside>
      </div>

      <footer className="gbp-foot">
        <span>{org.nombre} · {org.direccion}</span>
        <Link href={BASE} className="gbp-powered"><Mark /> Reservaciones con <b>GhostBooking</b></Link>
      </footer>

      <Consultar slug={slug} org={org} open={buscar} onClose={() => setBuscar(false)} />
    </div>
  );
}

function Consultar({ slug, org, open, onClose }: { slug: string; org: Org; open: boolean; onClose: () => void }) {
  const run = useAction();
  const [folio, setFolio] = useState("");
  const [tel, setTel] = useState("");
  const [r, setR] = useState<ReservaPublica | null>();
  const [motivo, setMotivo] = useState(false);
  const cerrar = () => { onClose(); setR(undefined); setMotivo(false); };
  return (
    <Modal open={open} onClose={cerrar} title="Consultar mi reservación">
      <form className="gb-form" onSubmit={(e) => { e.preventDefault(); setR(buscarReserva(slug, folio, tel)); setMotivo(false); }}>
        <div className="gb-form-2">
          <Field label="Folio"><input className="gb-input gb-mono" placeholder="GB-2612-3201" value={folio} onChange={(e) => setFolio(e.target.value)} required autoCapitalize="characters" /></Field>
          <Field label="Teléfono"><input className="gb-input" type="tel" inputMode="tel" value={tel} onChange={(e) => setTel(e.target.value)} required /></Field>
        </div>
        <button className="gb-btn gb-btn-pri">Buscar</button>
      </form>
      {r === null && <div className="gb-note is-bad"><IcAlert /><span>No encontramos una reservación con ese folio y ese teléfono.</span></div>}
      {r && (
        <div className="gb-card" style={{ display: "grid", gap: 10 }}>
          <div style={{ display: "flex", justifyContent: "space-between", gap: 8, alignItems: "center" }}>
            <b className="gb-mono">{r.folio}</b>
            <span className={`gb-badge is-${ESTADOS[r.estado].tono}`}><i />{ESTADOS[r.estado].nombre}</span>
          </div>
          <p>{r.servicio} · {capital(fechaLarga(r.desde, org.tz))}, {hora(r.desde, org.tz)} · {r.recurso}</p>
          {r.puedeCancelar ? (
            motivo ? (
              <div className="gb-actions">
                <span className="gb-small">¿Seguro que quieres cancelar?</span>
                <button type="button" className="gb-btn gb-btn-danger gb-btn-sm" onClick={async () => {
                  const x = await run(() => cancelarPublico(slug, folio, tel), "Tu reservación quedó cancelada.");
                  if (x.ok) setR(buscarReserva(slug, folio, tel));
                }}>Sí, cancelar</button>
                <button type="button" className="gb-btn gb-btn-ghost gb-btn-sm" onClick={() => setMotivo(false)}>No</button>
              </div>
            ) : (
              <button type="button" className="gb-btn gb-btn-danger" onClick={() => setMotivo(true)}>Cancelar reservación</button>
            )
          ) : (r.estado === "pending" || r.estado === "confirmed") ? (
            <p className="gb-small">Faltan menos de {org.reglas.cancelarHoras} h: para cancelar llama al {telefonoBonito(org.telefono)}.</p>
          ) : null}
        </div>
      )}
    </Modal>
  );
}
