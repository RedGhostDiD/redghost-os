"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { whatsappLink } from "@/lib/portafolio";
import { APP, BASE, MARCA } from "./data";
import { useSignedIn } from "./store";
import { IcArrowR, IcChat, IcGlobe, Lockup } from "./ui";

export const LINKS = [
  { href: `${BASE}/caracteristicas`, label: "Características" },
  { href: `${BASE}#negocios`, label: "Negocios" },
  { href: `${BASE}/precios`, label: "Planes" },
  { href: `${BASE}/contacto`, label: "Contacto" },
];

/** Thin top strip so nobody mistakes the demo for a real product. */
export function DemoBar() {
  return (
    <div className="gb-demobar" role="note">
      <span className="gb-demobar-tag">DEMO</span>
      <span>GhostBooking es un producto ficticio creado para un portafolio. Los datos son simulados y se guardan solo en tu navegador.</span>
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
    <header className={`gb-header ${open ? "is-open" : ""}`}>
      <Link href={BASE} onClick={close} aria-label="GhostBooking — inicio"><Lockup /></Link>
      <button type="button" className="gb-burger" aria-expanded={open} aria-controls="gb-nav" onClick={() => setOpen((o) => !o)}>
        <span className="sr-only">{open ? "Cerrar menú" : "Abrir menú"}</span>
        <i /><i />
      </button>
      <nav id="gb-nav" className="gb-nav" aria-label="Principal">
        {LINKS.map((l) => (
          <Link key={l.href} href={l.href} onClick={close} aria-current={path === l.href ? "page" : undefined}>{l.label}</Link>
        ))}
        {signed ? (
          <Link href={APP} onClick={close} className="gb-btn gb-btn-pri gb-btn-sm">Ir al panel <IcArrowR /></Link>
        ) : (
          <>
            <Link href={`${BASE}/entrar`} onClick={close} aria-current={path === `${BASE}/entrar` ? "page" : undefined}>Entrar</Link>
            <Link href={`${BASE}/registro`} onClick={close} className="gb-btn gb-btn-pri gb-btn-sm">Prueba gratis <IcArrowR /></Link>
          </>
        )}
      </nav>
    </header>
  );
}

// Real links of the portfolio's author: GhostBooking itself is fictional and has no social accounts.
const REDES = [
  { href: whatsappLink("Hola RedGhost, vi la demo de GhostBooking y quiero cotizar un sistema de reservaciones."), label: "WhatsApp de RedGhost", Icon: IcChat },
  { href: "/portafolio", label: "Portafolio de RedGhost", Icon: IcGlobe },
];

export function Footer() {
  return (
    <footer className="gb-footer">
      <div className="gb-footer-row">
        <div className="gb-footer-brand">
          <Lockup />
          <p>{MARCA.eslogan} Hecho en {MARCA.ciudad}.</p>
        </div>
        <nav className="gb-footer-nav" aria-label="Pie de página">
          {LINKS.map((l) => <Link key={l.href} href={l.href}>{l.label}</Link>)}
          <Link href={`${BASE}/entrar`}>Entrar al panel</Link>
          <Link href={`${BASE}/caso`}>Caso de estudio</Link>
        </nav>
        <div className="gb-footer-social">
          {REDES.map(({ href, label, Icon }) => (
            <a key={label} href={href} aria-label={label} title={label} {...(href.startsWith("http") ? { target: "_blank", rel: "noopener noreferrer" } : {})}><Icon /></a>
          ))}
        </div>
      </div>
      <div className="gb-footer-bottom">
        <span>© 2026 GhostBooking. Producto ficticio de portafolio.</span>
        <span>Diseñado y programado por RedGhost · <Link href={`${BASE}/caso`}>Ver cómo se hizo</Link></span>
      </div>
    </footer>
  );
}
