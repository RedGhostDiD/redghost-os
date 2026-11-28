"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import { BASE, CATEGORIAS, GALERIA, HERO, fotoDe, precio, type Platillo } from "./data";
import { Ancla } from "./Logo";
import { TEL_KEY } from "./Reservar";
import { MAX_PERSONAS, fechaCorta, hora, proximosDias, turnos, useEstado, useMenu, useMontado } from "./store";

// Interactive pieces of the home page. Everything renders with sensible content on
// the server; the browser adds the carousel, the tabs and the live menu.

const Flecha = ({ dir }: { dir: "izq" | "der" }) => (
  <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d={dir === "izq" ? "M15 5l-7 7 7 7" : "M9 5l7 7-7 7"} />
  </svg>
);

/* ---------- hero ---------- */

export function HeroCarrusel({ children }: { children: React.ReactNode }) {
  const [i, setI] = useState(0);
  const [pausa, setPausa] = useState(false);
  const n = HERO.length;
  const ir = (k: number) => setI((k + n) % n);

  useEffect(() => {
    if (pausa || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const t = setInterval(() => setI((k) => (k + 1) % n), 6500);
    return () => clearInterval(t);
  }, [pausa, n]);

  const actual = HERO[i];
  return (
    <section
      className="ma-hero2"
      aria-roledescription="carrusel"
      aria-label="Platillos de El Ancla"
      onMouseEnter={() => setPausa(true)}
      onMouseLeave={() => setPausa(false)}
      onFocusCapture={() => setPausa(true)}
      onBlurCapture={() => setPausa(false)}
    >
      <div className="ma-hero2-fotos">
        {HERO.map((f, k) => (
          <div key={f.src} className={`ma-hero2-foto ${k === i ? "is-on" : ""}`} aria-hidden={k !== i}>
            <Image src={f.src} alt={k === i ? f.alt : ""} fill priority={k === 0} sizes="100vw" />
          </div>
        ))}
      </div>
      <div className="ma-hero2-in">{children}</div>
      <button type="button" className="ma-flecha ma-hero2-prev" onClick={() => ir(i - 1)} aria-label="Foto anterior"><Flecha dir="izq" /></button>
      <button type="button" className="ma-flecha ma-hero2-next" onClick={() => ir(i + 1)} aria-label="Foto siguiente"><Flecha dir="der" /></button>
      <div className="ma-puntos ma-hero2-puntos">
        {HERO.map((f, k) => (
          <button key={f.src} type="button" aria-label={`Foto ${k + 1} de ${n}`} aria-current={k === i} onClick={() => ir(k)} />
        ))}
      </div>
      <span className="ma-hero2-credit">Foto: {actual.autor} / Unsplash</span>
    </section>
  );
}

/* ---------- menu tabs ---------- */

function Tarjeta({ p }: { p: Platillo }) {
  const foto = fotoDe(p);
  return (
    <article className={`ma-card ${p.disponible ? "" : "is-off"}`}>
      <div className="ma-card-img">
        {/* eslint-disable-next-line @next/next/no-img-element -- photo may be a data URL uploaded in the panel */}
        {foto ? <img src={foto.src} alt={foto.alt || p.nombre} loading="lazy" /> : <span className="ma-nofoto"><Ancla size={34} /></span>}
        {!p.disponible && <span className="ma-tag ma-tag-coral">Agotado hoy</span>}
      </div>
      <div className="ma-card-body">
        <h3>{p.nombre}</h3>
        <p>{p.desc}</p>
        <b>{precio(p.precio)} <small>MXN</small></b>
      </div>
    </article>
  );
}

export function MenuPestanas() {
  const menu = useMenu();
  const [cat, setCat] = useState(CATEGORIAS[0].id);
  // Dishes with a photo first, so the four cards always look like food.
  const lista = menu
    .filter((p) => p.categoria === cat)
    .sort((a, b) => Number(!!fotoDe(b)) - Number(!!fotoDe(a)))
    .slice(0, 4);
  return (
    <>
      <div className="ma-pills" role="group" aria-label="Categorías del menú">
        {CATEGORIAS.map((c) => (
          <button key={c.id} type="button" aria-pressed={cat === c.id} onClick={() => setCat(c.id)}>{c.nombre}</button>
        ))}
      </div>
      <div className="ma-cards" aria-live="polite">
        {lista.map((p) => <Tarjeta key={p.id} p={p} />)}
      </div>
    </>
  );
}

/* ---------- specialties list ---------- */

export function ListaEspecial() {
  const menu = useMenu();
  const lista = menu
    .filter((p) => p.especialidad)
    .sort((a, b) => Number(b.categoria === "especialidades") - Number(a.categoria === "especialidades"))
    .slice(0, 4);
  return (
    <ul className="ma-esp-lista">
      {lista.map((p) => (
        <li key={p.id}>
          <Ancla size={26} />
          <span>{p.nombre}</span>
          {!p.disponible && <small>Agotado hoy</small>}
        </li>
      ))}
    </ul>
  );
}

/* ---------- gallery strip ---------- */

export function GaleriaCarrusel() {
  const ref = useRef<HTMLDivElement>(null);
  const [pag, setPag] = useState(0);
  const [pags, setPags] = useState(3);

  const medir = () => {
    const el = ref.current;
    if (!el) return;
    const total = Math.max(1, Math.round(el.scrollWidth / el.clientWidth));
    setPags(total);
    setPag(Math.min(total - 1, Math.round(el.scrollLeft / el.clientWidth)));
  };
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const ro = new ResizeObserver(medir);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const mover = (d: number) => ref.current?.scrollBy({ left: d * ref.current.clientWidth, behavior: "smooth" });
  const irA = (k: number) => ref.current?.scrollTo({ left: k * ref.current.clientWidth, behavior: "smooth" });

  return (
    <div className="ma-gal">
      <button type="button" className="ma-flecha" onClick={() => mover(-1)} aria-label="Fotos anteriores" disabled={pag === 0}><Flecha dir="izq" /></button>
      <div className="ma-gal-track" ref={ref} onScroll={medir} tabIndex={0} aria-label="Galería de fotos">
        {GALERIA.slice(0, 15).map((f) => (
          <Link key={f.src} href={`${BASE}/galeria`} className="ma-gal-item">
            <Image src={f.src} alt={f.alt} fill sizes="(max-width: 720px) 45vw, 18vw" />
          </Link>
        ))}
      </div>
      <button type="button" className="ma-flecha" onClick={() => mover(1)} aria-label="Fotos siguientes" disabled={pag >= pags - 1}><Flecha dir="der" /></button>
      <div className="ma-puntos ma-gal-puntos">
        {Array.from({ length: pags }, (_, k) => (
          <button key={k} type="button" aria-label={`Página ${k + 1} de ${pags}`} aria-current={k === pag} onClick={() => irA(k)} />
        ))}
      </div>
    </div>
  );
}

/* ---------- quick booking bar ---------- */

const Ico = ({ d }: { d: string }) => (
  <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={d} /></svg>
);
const IC_FECHA = "M5 5h14a1 1 0 0 1 1 1v14a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1zM16 3v4M8 3v4M4 10h16";
const IC_HORA = "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 7v5l3 2";
const IC_GENTE = "M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM2 21c0-4 3-6 7-6s7 2 7 6M16 3.5a4 4 0 0 1 0 7.5M18 15c2.5.5 4 2.5 4 6";
const IC_TEL = "M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2";

export function ReservaRapida() {
  const router = useRouter();
  const montado = useMontado();
  const estado = useEstado();
  const dias = useMemo(() => (montado ? proximosDias().slice(0, 14) : []), [montado]);
  const [fecha, setFecha] = useState("");
  const [horaSel, setHoraSel] = useState("");
  const [personas, setPersonas] = useState("");
  const [tel, setTel] = useState("");

  const dia = fecha || dias[0] || "";
  const n = Number(personas) || 2;
  const horas = useMemo(() => (dia ? turnos(estado, dia).filter((t) => t.libres >= n) : []), [estado, dia, n]);

  const enviar = (ev: React.FormEvent) => {
    ev.preventDefault();
    const q = new URLSearchParams();
    if (dia) q.set("fecha", dia);
    if (horaSel && horas.some((t) => String(t.hora) === horaSel)) q.set("hora", horaSel);
    if (personas) q.set("personas", personas);
    try {
      if (tel.trim()) sessionStorage.setItem(TEL_KEY, tel.trim());
    } catch {
      /* private mode: the form just asks again */
    }
    router.push(`${BASE}/reservaciones?${q}#reservar`);
  };

  return (
    <form className="ma-rapida" onSubmit={enviar} aria-label="Reservación rápida">
      <label className="ma-rapida-campo">
        <Ico d={IC_FECHA} />
        <span className="sr-only">Fecha</span>
        <select value={fecha} onChange={(e) => { setFecha(e.target.value); setHoraSel(""); }}>
          <option value="">{montado ? `Fecha · ${dias[0] ? fechaCorta(dias[0]) : ""}` : "Fecha"}</option>
          {dias.map((d) => <option key={d} value={d}>{fechaCorta(d)}</option>)}
        </select>
      </label>
      <label className="ma-rapida-campo">
        <Ico d={IC_HORA} />
        <span className="sr-only">Hora</span>
        <select value={horaSel} onChange={(e) => setHoraSel(e.target.value)}>
          <option value="">Hora</option>
          {horas.map((t) => <option key={t.hora} value={t.hora}>{hora(t.hora)}</option>)}
        </select>
      </label>
      <label className="ma-rapida-campo">
        <Ico d={IC_GENTE} />
        <span className="sr-only">Número de personas</span>
        <select value={personas} onChange={(e) => setPersonas(e.target.value)}>
          <option value="">Número de personas</option>
          {Array.from({ length: MAX_PERSONAS }, (_, k) => k + 1).map((k) => (
            <option key={k} value={k}>{k} {k === 1 ? "persona" : "personas"}</option>
          ))}
        </select>
      </label>
      <label className="ma-rapida-campo">
        <Ico d={IC_TEL} />
        <span className="sr-only">Tu teléfono</span>
        <input type="tel" inputMode="tel" autoComplete="tel" placeholder="Tu teléfono" value={tel} onChange={(e) => setTel(e.target.value)} />
      </label>
      <button type="submit" className="ma-btn ma-btn-dark">
        <Ico d={IC_FECHA} /> Solicitar reservación
      </button>
    </form>
  );
}
