"use client";

import Link from "next/link";
import { BASE, CATEGORIAS, HORARIO, HORARIO_TEXTO, fotoDe, precio, type Platillo } from "./data";
import { Ancla, Ola } from "./Logo";
import { useMenu, useMontado } from "./store";

// Everything here reads the live menu (base data + admin edits), so a price or
// availability change in the panel shows up on the public site right away.

function SinFoto() {
  return (
    <span className="ma-nofoto">
      <Ancla size={28} />
    </span>
  );
}

function Plato({ p, fotos }: { p: Platillo; fotos: boolean }) {
  const foto = fotos ? fotoDe(p) : null;
  return (
    <li className={`ma-plato ${foto ? "" : "no-thumb"} ${p.disponible ? "" : "is-off"}`}>
      {foto && (
        <span className="ma-plato-thumb">
          {/* eslint-disable-next-line @next/next/no-img-element -- uploaded photos are data URLs */}
          <img src={foto.src} alt="" loading="lazy" />
        </span>
      )}
      <div>
        <p className="ma-plato-line">
          <span className="ma-plato-name">{p.nombre}</span>
          <span className="ma-plato-dots" aria-hidden="true" />
          <span className="ma-plato-price">{precio(p.precio)}</span>
        </p>
        {p.desc && <p className="ma-plato-desc">{p.desc}</p>}
        {(p.porcion || p.especialidad || !p.disponible) && (
          <p className="ma-plato-extra">
            {!p.disponible && <span className="ma-tag ma-tag-coral">Agotado hoy</span>}
            {p.especialidad && p.disponible && <span className="ma-tag">De la casa</span>}
            {p.porcion && <span>{p.porcion}</span>}
          </p>
        )}
      </div>
    </li>
  );
}

/** The printed palapa menu. `solo` limits categories; `max` limits dishes per category. */
export function Carta({ solo, max, fotos = true, encabezado = true }: { solo?: string[]; max?: number; fotos?: boolean; encabezado?: boolean }) {
  const menu = useMenu();
  const cats = CATEGORIAS.filter((c) => !solo || solo.includes(c.id));
  return (
    <div className="ma-carta">
      {encabezado && (
        <header className="ma-carta-head">
          <Ancla size={44} className="ma-ancla-mark" />
          <p className="ma-label">Mariscos El Ancla</p>
          <h2 className="ma-h2">La carta</h2>
          <Ola className="ma-ola-short" />
        </header>
      )}
      <div className="ma-carta-cols">
        {cats.map((c) => {
          const lista = menu.filter((p) => p.categoria === c.id);
          const vista = max ? lista.slice(0, max) : lista;
          if (!vista.length) return null;
          return (
            <section key={c.id} id={c.id} className="ma-carta-cat" aria-labelledby={`cat-${c.id}`}>
              <h2 id={`cat-${c.id}`}>{c.nombre}</h2>
              <p>{c.nota}</p>
              <ul>
                {vista.map((p) => <Plato key={p.id} p={p} fotos={fotos} />)}
              </ul>
            </section>
          );
        })}
      </div>
      <div className="ma-menu-foot">
        <span>Precios en pesos mexicanos con IVA incluido.</span>
        <span>Los platillos crudos o poco cocidos aumentan el riesgo de enfermedades transmitidas por alimentos.</span>
      </div>
    </div>
  );
}

/** Specialty cards: the dishes marked "de la casa" in the admin. */
export function Especiales({ detalle = false }: { detalle?: boolean }) {
  const menu = useMenu();
  const lista = menu.filter((p) => p.especialidad);
  return (
    <div className="ma-esp-grid">
      {lista.map((p) => {
        const foto = fotoDe(p);
        return (
          <article key={p.id} className="ma-esp">
            <div className="ma-esp-img">
              {/* eslint-disable-next-line @next/next/no-img-element -- photo may be an uploaded data URL */}
              {foto ? <img src={foto.src} alt={foto.alt || p.nombre} loading="lazy" /> : <SinFoto />}
              {p.disponible ? <span className="ma-tag">De la casa</span> : <span className="ma-tag ma-tag-coral">Agotado hoy</span>}
            </div>
            <div className="ma-esp-body">
              <div className="ma-esp-top">
                <h3 className="ma-h3">{p.nombre}</h3>
                <span className="ma-esp-price">{precio(p.precio)}</span>
              </div>
              <p className="ma-esp-desc">{p.desc}</p>
              {detalle && p.porcion && <p className="ma-esp-meta">{p.porcion}</p>}
            </div>
          </article>
        );
      })}
    </div>
  );
}

/** Hours table with today highlighted once we know the visitor's date. */
export function Horario() {
  const montado = useMontado();
  const hoy = montado ? new Date().getDay() : -1;
  const fila = (dias: string) =>
    hoy === 1 ? dias === "Lunes" : hoy >= 2 && hoy <= 4 ? dias.startsWith("Martes") : hoy >= 0 ? dias.startsWith("Viernes") : false;
  return (
    <dl className="ma-hours">
      {HORARIO_TEXTO.map((h) => (
        <div key={h.dias} className={fila(h.dias) ? "is-today" : undefined}>
          <dt>{h.dias}</dt>
          <dd>{h.horas}</dd>
        </div>
      ))}
    </dl>
  );
}

/** "Abierto ahora · cierra a las 19:00" in the hero. */
export function AbiertoAhora() {
  const montado = useMontado();
  if (!montado) return <span><i />Martes a domingo</span>;
  const d = new Date();
  const h = HORARIO[d.getDay()];
  const min = d.getHours() * 60 + d.getMinutes();
  if (h && min >= h.abre && min < h.cierra) return <span><i />Abierto ahora · cierra a las {h.cierra / 60}:00</span>;
  for (let i = 1; i <= 7; i++) {
    const s = HORARIO[(d.getDay() + i) % 7];
    const hoyAntes = h && min < h.abre;
    if (hoyAntes) return <span className="is-closed"><i />Cerrado · hoy abrimos a las {h.abre / 60}:00</span>;
    if (s) return <span className="is-closed"><i />Cerrado · {i === 1 ? "mañana" : "el " + new Date(d.getFullYear(), d.getMonth(), d.getDate() + i).toLocaleDateString("es-MX", { weekday: "long" })} abrimos a las {s.abre / 60}:00</span>;
  }
  return null;
}

export function VerMenu() {
  return <Link href={`${BASE}/menu`} className="ma-link">Ver la carta completa</Link>;
}
