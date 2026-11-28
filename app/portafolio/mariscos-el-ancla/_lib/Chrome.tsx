"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { BASE, HORARIO_TEXTO, NEGOCIO, mapsLink } from "./data";
import { Ancla, Lockup } from "./Logo";

export const LINKS = [
  { href: BASE, label: "Inicio" },
  { href: `${BASE}/menu`, label: "Menú" },
  { href: `${BASE}/especialidades`, label: "Especialidades" },
  { href: `${BASE}/nosotros`, label: "Nosotros" },
  { href: `${BASE}/galeria`, label: "Galería" },
  { href: `${BASE}/reservaciones`, label: "Reservaciones" },
  { href: `${BASE}/contacto`, label: "Contacto" },
];

const IcCalendario = () => (
  <svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <rect x="4" y="5" width="16" height="16" rx="2" /><path d="M16 3v4M8 3v4M4 11h16M8 15h2M14 15h2" />
  </svg>
);

/** Thin strip so nobody mistakes the demo for a real restaurant. */
export function DemoBar() {
  return (
    <div className="ma-demobar" role="note">
      <span className="ma-demobar-tag">Demo</span>
      <span className="ma-demobar-txt">Sitio de demostración: El Ancla es un restaurante ficticio y las reservaciones son de prueba.</span>
      <Link href={`${BASE}/caso`}>Ver caso de estudio</Link>
    </div>
  );
}

export function Header() {
  const path = usePathname();
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);

  return (
    <header className={`ma-header ${open ? "is-open" : ""}`}>
      <div className="ma-header-in">
        <Link href={BASE} onClick={close} aria-label="Mariscos El Ancla — inicio" className="ma-header-logo">
          <Lockup size={40} />
        </Link>
        <button type="button" className="ma-burger" aria-expanded={open} aria-controls="ma-nav" onClick={() => setOpen((o) => !o)}>
          <span className="sr-only">{open ? "Cerrar menú" : "Abrir menú"}</span>
          <i /><i />
        </button>
        <nav id="ma-nav" className="ma-nav" aria-label="Principal">
          {LINKS.map((l) => (
            <Link key={l.href} href={l.href} onClick={close} aria-current={path === l.href ? "page" : undefined}>
              {l.label}
            </Link>
          ))}
        </nav>
        <Link href={`${BASE}/reservaciones`} onClick={close} className="ma-btn ma-btn-outline ma-header-cta">
          <IcCalendario /> Reservar ahora
        </Link>
      </div>
    </header>
  );
}

/** Phone-only action bar: the three things people come to do. */
export function BarraMovil() {
  const path = usePathname();
  if (path === `${BASE}/reservaciones`) return null;
  return (
    <nav className="ma-bar" aria-label="Acciones rápidas">
      <a href={`tel:${NEGOCIO.telefonoTel}`}>
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2" /></svg>
        Llamar
      </a>
      <Link href={`${BASE}/reservaciones`} className="is-main">
        <svg viewBox="0 0 24 24" aria-hidden="true"><rect x="4" y="5" width="16" height="16" rx="2" /><path d="M16 3v4M8 3v4M4 11h16" /></svg>
        Reservar
      </Link>
      <a href={mapsLink} target="_blank" rel="noopener">
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21s-7-6.2-7-11a7 7 0 0 1 14 0c0 4.8-7 11-7 11z" /><circle cx="12" cy="10" r="2.5" /></svg>
        Cómo llegar
      </a>
    </nav>
  );
}

const REDES = [
  { n: "Facebook", d: "M14 8h3V4h-3c-2.8 0-4 1.8-4 4.3V11H7v4h3v9h4v-9h3l.6-4H14V8.6c0-.4.3-.6.6-.6z" },
  { n: "Instagram", d: "M7 3h10a4 4 0 0 1 4 4v10a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4V7a4 4 0 0 1 4-4zm5 5a4 4 0 1 0 0 8 4 4 0 0 0 0-8zm5.2-1.6a1.1 1.1 0 1 0 0 2.2 1.1 1.1 0 0 0 0-2.2z" },
  { n: "TikTok", d: "M14 3h3.2c.3 2.2 1.7 3.6 3.8 3.8V10c-1.4 0-2.7-.4-3.8-1.1V15a6 6 0 1 1-6-6v3.3a2.7 2.7 0 1 0 2.8 2.7z" },
  { n: "YouTube", d: "M21.6 7.2a2.6 2.6 0 0 0-1.8-1.8C18.2 5 12 5 12 5s-6.2 0-7.8.4a2.6 2.6 0 0 0-1.8 1.8C2 8.8 2 12 2 12s0 3.2.4 4.8a2.6 2.6 0 0 0 1.8 1.8C5.8 19 12 19 12 19s6.2 0 7.8-.4a2.6 2.6 0 0 0 1.8-1.8c.4-1.6.4-4.8.4-4.8s0-3.2-.4-4.8zM10 15V9l5.2 3z" },
];

const Ic = ({ d }: { d: string }) => (
  <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={d} /></svg>
);

export function Footer() {
  return (
    <footer className="ma-footer">
      <div className="ma-footer-grid">
        <Link href={BASE} className="ma-footer-logo" aria-label="Mariscos El Ancla — inicio"><Lockup size={64} /></Link>
        <ul className="ma-footer-datos">
          <li><Ic d="M12 21s-7-6.2-7-11a7 7 0 0 1 14 0c0 4.8-7 11-7 11zM12 12.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5z" />{NEGOCIO.direccion}, {NEGOCIO.ciudad}</li>
          <li><Ic d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2" /><a href={`tel:${NEGOCIO.telefonoTel}`}>{NEGOCIO.telefono}</a></li>
          <li><Ic d="M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 7v5l3 2" /><span>{HORARIO_TEXTO.slice(1).map((h) => `${h.dias}: ${h.horas}`).join(" · ")} · Lunes cerrado</span></li>
        </ul>
        <div className="ma-footer-redes">
          <p>Síguenos en:</p>
          <div>
            {REDES.map((r) => (
              <span key={r.n} title={`${r.n} (demo)`}>
                <svg viewBox="0 0 24 24" width="24" height="24" fill="currentColor" aria-hidden="true"><path d={r.d} /></svg>
                <span className="sr-only">{r.n} (sitio de demostración, sin cuenta real)</span>
              </span>
            ))}
          </div>
        </div>
        <a href={mapsLink} target="_blank" rel="noopener" className="ma-footer-mapa" aria-label="Ver la ubicación en Google Maps">
          <svg viewBox="0 0 160 100" aria-hidden="true">
            <rect width="160" height="100" fill="#eef1ee" />
            <path d="M-5 70L60 52 170 64M40 -5l14 110M100 -5l-8 110M-5 24l170 18" stroke="#fff" strokeWidth="7" fill="none" />
            <path d="M-5 70L60 52 170 64M40 -5l14 110M100 -5l-8 110M-5 24l170 18" stroke="#d9dfdb" strokeWidth="1" fill="none" />
            <path d="M120 0v100" stroke="#f5d68a" strokeWidth="5" />
            <path d="M80 30c-7 0-12 5-12 12 0 9 12 22 12 22s12-13 12-22c0-7-5-12-12-12z" fill="#e1574a" />
            <circle cx="80" cy="42" r="4" fill="#fff" />
          </svg>
          <span>Cómo llegar</span>
        </a>
      </div>
      <div className="ma-footer-bottom">
        <span>© {new Date().getFullYear()} Mariscos El Ancla. Negocio ficticio, proyecto de portafolio de RedGhost · <Link href={`${BASE}/caso`}>Caso de estudio</Link> · <Link href={`${BASE}/admin`}>Panel</Link></span>
        <span className="ma-footer-firma">Buena comida, buenos momentos. <Ancla size={22} /></span>
      </div>
    </footer>
  );
}

/** Soft fade-in the first time a block scrolls into view. Content is visible without JS. */
export function Aparece({ children, className = "", as: Tag = "div" }: { children: React.ReactNode; className?: string; as?: "div" | "section" | "li" }) {
  const ref = useRef<HTMLElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const r = el.getBoundingClientRect();
    if (r.top < innerHeight * 0.92) return; // already on screen: no animation
    el.classList.add("ma-in-wait");
    const io = new IntersectionObserver(([en]) => {
      if (en.isIntersecting) {
        el.classList.add("ma-in");
        io.disconnect();
      }
    }, { rootMargin: "0px 0px -8% 0px" });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return <Tag ref={ref as never} className={className}>{children}</Tag>;
}
