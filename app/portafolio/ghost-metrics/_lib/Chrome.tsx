"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { APP, BASE, MARCA } from "./data";
import { whatsappLink } from "@/lib/portafolio";
import { IcArrowR, IcChat, IcGlobe } from "./icons";
import { Lockup } from "./logos";
import { useSignedIn } from "./store";

export const LINKS = [
  { href: BASE, label: "Inicio" },
  { href: `${BASE}/caracteristicas`, label: "Características" },
  { href: `${BASE}/precios`, label: "Planes" },
  { href: `${BASE}/nosotros`, label: "Nosotros" },
  { href: `${BASE}/contacto`, label: "Contacto" },
];

/** Thin top strip so nobody mistakes the demo for a real product. */
export function DemoBar() {
  return (
    <div className="gm-demobar" role="note">
      <span className="gm-demobar-tag">DEMO</span>
      <span>GhostMetrics es un producto ficticio creado para un portafolio. Los datos son simulados.</span>
      <Link href={`${BASE}/caso`}>Ver caso de estudio</Link>
    </div>
  );
}

export function Header() {
  const path = usePathname();
  const [open, setOpen] = useState(false);
  const signed = useSignedIn();
  const close = () => setOpen(false);
  return (
    <header className={`gm-header ${open ? "is-open" : ""}`}>
      <Link href={BASE} onClick={close} aria-label="GhostMetrics — inicio"><Lockup /></Link>
      <button type="button" className="gm-burger" aria-expanded={open} aria-controls="gm-nav" onClick={() => setOpen((o) => !o)}>
        <span className="sr-only">{open ? "Cerrar menú" : "Abrir menú"}</span>
        <i /><i />
      </button>
      <nav id="gm-nav" className="gm-nav" aria-label="Principal">
        {LINKS.slice(1).map((l) => (
          <Link key={l.href} href={l.href} onClick={close} aria-current={path === l.href ? "page" : undefined}>{l.label}</Link>
        ))}
        {signed ? (
          <Link href={APP} onClick={close} className="gm-btn gm-btn-pri gm-btn-sm">Ir al panel <IcArrowR className="gm-lock" /></Link>
        ) : (
          <>
            <Link href={`${BASE}/login`} onClick={close} aria-current={path === `${BASE}/login` ? "page" : undefined}>Iniciar sesión</Link>
            <Link href={`${BASE}/registro`} onClick={close} className="gm-btn gm-btn-pri gm-btn-sm">Comenzar <IcArrowR className="gm-lock" /></Link>
          </>
        )}
      </nav>
    </header>
  );
}

// Real links of the portfolio's author: GhostMetrics itself is fictional and has no social accounts.
const REDES = [
  { href: whatsappLink("Hola RedGhost, vi la demo de GhostMetrics y quiero cotizar un proyecto."), label: "WhatsApp de RedGhost", Icon: IcChat },
  { href: "/portafolio", label: "Portafolio de RedGhost", Icon: IcGlobe },
];

export function Footer() {
  return (
    <footer className="gm-footer">
      <div className="gm-footer-row">
        <div className="gm-footer-brand">
          <Lockup />
          <p>{MARCA.eslogan}</p>
        </div>
        <nav className="gm-footer-nav" aria-label="Pie de página">
          {LINKS.slice(1).map((l) => <Link key={l.href} href={l.href}>{l.label}</Link>)}
          <Link href={`${BASE}/terminos`}>Términos y privacidad</Link>
        </nav>
        <div className="gm-footer-social">
          {REDES.map(({ href, label, Icon }) => (
            <a key={label} href={href} aria-label={label} title={label} {...(href.startsWith("http") ? { target: "_blank", rel: "noopener noreferrer" } : {})}><Icon /></a>
          ))}
        </div>
      </div>
      <div className="gm-footer-bottom">
        <span>© 2026 GhostMetrics. All rights reserved.</span>
        <span>Producto ficticio de portafolio, hecho por RedGhost · <Link href={`${BASE}/caso`}>Ver caso de estudio</Link></span>
      </div>
    </footer>
  );
}
