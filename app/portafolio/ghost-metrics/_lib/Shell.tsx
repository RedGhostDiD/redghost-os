"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import { APP, BASE, can, entero, PLANES, pct, pesos, ROLES, type Action, type Plan } from "./data";
import { addDays } from "./dates";
import { IcAlert, IcAnalytics, IcBell, IcInfo, IcLock, IcLogout, IcMenu, IcOverview, IcProducts, IcReports, IcSales, IcSearch, IcSettings, IcUsers, IcX } from "./icons";
import { Lockup } from "./logos";
import { inRange, summarize } from "./metrics";
import { DEMO_USERS } from "./seed";
import { login, logout, orgsOf, resetDemo, switchOrg, useGM, type Dataset } from "./store";
import type { Org, Role, User } from "./types";
import { initials, PeriodPicker, RangeProvider, ToastProvider, useAction, useDismiss } from "./ui";

export interface AppCtx {
  user: User;
  org: Org;
  role: Role;
  plan: Plan;
  data: Dataset;
  can: (a: Action) => boolean;
}
/** For pages inside the shell: the shell only renders them once all of this exists. */
export function useApp(): AppCtx {
  const gm = useGM();
  return { user: gm.user!, org: gm.org!, role: gm.role!, plan: PLANES[gm.org!.plan], data: gm.data!, can: gm.can };
}

/* ---------- shared transaction search (top bar ↔ Ventas) ---------- */
const SearchCtx = createContext<{ q: string; setQ: (q: string) => void }>({ q: "", setQ: () => {} });
export const useAppSearch = () => useContext(SearchCtx);

type NavItem = { href: string; label: string; Icon: (p: { className?: string }) => React.ReactNode; period?: boolean; locked?: (plan: Plan, role: Role) => boolean };
const NAV: NavItem[] = [
  { href: APP, label: "Resumen", Icon: IcOverview, period: true },
  { href: `${APP}/analiticas`, label: "Analíticas", Icon: IcAnalytics, period: true, locked: (p, r) => !p.analytics || !can(r, "analytics.view") },
  { href: `${APP}/ventas`, label: "Ventas", Icon: IcSales, period: true },
  { href: `${APP}/productos`, label: "Productos", Icon: IcProducts, period: true },
  { href: `${APP}/reportes`, label: "Reportes", Icon: IcReports, locked: (_, r) => !can(r, "reports.view") },
  { href: `${APP}/usuarios`, label: "Usuarios", Icon: IcUsers, locked: (p, r) => !p.users || !can(r, "members.view") },
  { href: `${APP}/configuracion`, label: "Configuración", Icon: IcSettings },
];

function NavLinks({ plan, role, onNav }: { plan: Plan; role: Role; onNav?: () => void }) {
  const path = usePathname();
  return (
    <>
      {NAV.map(({ href, label, Icon, locked }) => (
        <Link key={href} href={href} className="gm-side-link" aria-current={path === href ? "page" : undefined} onClick={onNav} title={label}>
          <Icon />
          <span className="gm-side-label">{label}</span>
          {locked?.(plan, role) && <IcLock className="gm-lock" />}
        </Link>
      ))}
    </>
  );
}

function OrgSelect({ org, userId, id }: { org: Org; userId: string; id: string }) {
  const run = useAction();
  const orgs = orgsOf(userId);
  return (
    <div className="gm-orgsel">
      <label className="gm-orgsel-h" htmlFor={id}>Negocio activo</label>
      <select id={id} className="gm-select" value={org.id} onChange={(e) => run(() => switchOrg(e.target.value))}>
        {orgs.map((o) => <option key={o.org.id} value={o.org.id}>{o.org.name}</option>)}
      </select>
    </div>
  );
}

function UserMenu({ user, role }: { user: User; role: Role }) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const router = useRouter();
  const run = useAction();
  const close = useCallback(() => setOpen(false), []);
  useDismiss(open, close, ref);

  return (
    <div className="gm-pop" ref={ref}>
      <button type="button" className="gm-icon-btn gm-avatar-btn" aria-expanded={open} aria-haspopup="menu" aria-label={`Cuenta de ${user.name}`} onClick={() => setOpen((o) => !o)}>
        <span className="gm-avatar sm">{initials(user.name)}</span>
      </button>
      {open && (
        <div className="gm-menu gm-menu-right" role="menu">
          <div className="gm-menu-who"><strong>{user.name}</strong><span>{user.email} · {ROLES[role].name}</span></div>
          <hr />
          <p className="gm-menu-h">Ver la demo como</p>
          {DEMO_USERS.map((u) => {
            const r = orgsOf(u.id).find((x) => x.org.id === "org-tostado")?.role;
            return (
              <button key={u.id} type="button" role="menuitem" aria-current={u.id === user.id} onClick={() => { run(() => login(u.id, "org-tostado"), `Ahora ves la demo como ${u.name}`); setOpen(false); }}>
                <span className="gm-avatar sm">{initials(u.name)}</span>{u.name}<small>{r ? ROLES[r].name : "—"}</small>
              </button>
            );
          })}
          <hr />
          <Link href={`${BASE}/caso`} role="menuitem">Ver caso de estudio</Link>
          <button type="button" role="menuitem" onClick={() => { if (confirm("¿Restablecer la demo? Se borran las ventas, productos y cambios que hiciste en este navegador.")) { resetDemo(); setOpen(false); } }}>Restablecer la demo</button>
          <button type="button" role="menuitem" onClick={() => { logout(); router.push(`${BASE}/login`); }}><IcLogout className="gm-lock" />Cerrar sesión</button>
        </div>
      )}
    </div>
  );
}

/** Notifications derived from the business's own records: nothing is stored. */
function Notifications({ data, plan }: { data: Dataset; plan: Plan }) {
  const [open, setOpen] = useState(false);
  const [seen, setSeen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const close = useCallback(() => setOpen(false), []);
  useDismiss(open, close, ref);

  const items = useMemo(() => {
    const out: { tone: "warn" | "bad" | "info"; title: string; body: string; href?: string }[] = [];
    const today = summarize(inRange(data.sales, { from: data.today, to: data.today }));
    const month = summarize(inRange(data.sales, { from: addDays(data.today, -29), to: data.today }));
    if (month.pending) out.push({ tone: "warn", title: `${entero(month.pending)} ${month.pending === 1 ? "venta pendiente" : "ventas pendientes"} de pago`, body: `${pesos(month.pendingAmount)} que todavía no cuentan como ingreso.`, href: `${APP}/ventas?estado=pendiente` });
    const lost = month.all ? (month.cancelled + month.refunded) / month.all : 0;
    if (lost > 0.05) out.push({ tone: "bad", title: "Cancelaciones arriba de lo normal", body: `${pct(lost).replace("+", "")} de las ventas de los últimos 30 días se cancelaron o reembolsaron.`, href: `${APP}/ventas?estado=cancelada` });
    out.push({ tone: "info", title: today.orders ? `${entero(today.orders)} ${today.orders === 1 ? "venta pagada" : "ventas pagadas"} hoy` : "Sin ventas pagadas hoy todavía", body: today.orders ? `${pesos(today.revenue)} en ingresos del día.` : "Las ventas que registres aparecen al momento." });
    if (plan.historyDays) out.push({ tone: "info", title: `Historial de ${plan.historyDays} días`, body: `Tu plan ${plan.name} consulta hasta ${plan.historyDays} días. Los datos anteriores se conservan.`, href: `${APP}/configuracion#plan` });
    return out;
  }, [data, plan]);
  const alerts = items.filter((x) => x.tone !== "info").length;

  return (
    <div className="gm-pop" ref={ref}>
      <button type="button" className="gm-icon-btn" aria-expanded={open} aria-haspopup="true" aria-label={`Notificaciones${alerts && !seen ? `, ${alerts} nuevas` : ""}`}
        onClick={() => { setOpen((o) => !o); setSeen(true); }}>
        <IcBell />
        {alerts > 0 && !seen && <span className="gm-dot" aria-hidden="true" />}
      </button>
      {open && (
        <div className="gm-menu gm-menu-right gm-notes" role="region" aria-label="Notificaciones">
          <p className="gm-menu-h">Notificaciones</p>
          {items.map((n) => {
            const body = (
              <>
                <span className={`gm-note-ic ${n.tone}`}>{n.tone === "info" ? <IcInfo /> : <IcAlert />}</span>
                <span><strong>{n.title}</strong><small>{n.body}</small></span>
              </>
            );
            return n.href
              ? <Link key={n.title} href={n.href} className="gm-note" onClick={close}>{body}</Link>
              : <div key={n.title} className="gm-note">{body}</div>;
          })}
        </div>
      )}
    </div>
  );
}

function TopSearch() {
  const { q, setQ } = useAppSearch();
  const router = useRouter();
  const path = usePathname();
  const [draft, setDraft] = useState(q);
  // Follow edits made from the Ventas page's own search box.
  const [lastQ, setLastQ] = useState(q);
  if (q !== lastQ) { setLastQ(q); setDraft(q); }
  return (
    <form className="gm-search" role="search" onSubmit={(e) => { e.preventDefault(); setQ(draft.trim()); if (path !== `${APP}/ventas`) router.push(`${APP}/ventas`); }}>
      <IcSearch />
      <label className="sr-only" htmlFor="gm-top-q">Buscar ventas</label>
      <input id="gm-top-q" type="search" placeholder="Buscar ventas por folio o producto…" value={draft} onChange={(e) => setDraft(e.target.value)} />
    </form>
  );
}

/** Page title row. Pages that depend on a period get the period picker on the right. */
export function PageHead({ title, sub, children }: { title: React.ReactNode; sub?: React.ReactNode; children?: React.ReactNode }) {
  const path = usePathname();
  const gm = useGM();
  const period = NAV.find((n) => n.href === path)?.period && gm.org && gm.data;
  return (
    <div className="gm-page-head">
      <div><h1>{title}</h1>{sub && <p>{sub}</p>}</div>
      {(children || period) && (
        <div className="gm-actions">
          {children}
          {period && <PeriodPicker plan={gm.org!.plan} today={gm.data!.today} />}
        </div>
      )}
    </div>
  );
}

function Frame({ children }: { children: React.ReactNode }) {
  const gm = useGM();
  const router = useRouter();
  const path = usePathname();
  const [menu, setMenu] = useState(false);
  const [q, setQ] = useState("");
  const search = useMemo(() => ({ q, setQ }), [q]);
  const missing = gm.ready && (!gm.session || !gm.org || !gm.role);

  useEffect(() => {
    if (missing) router.replace(`${BASE}/login`);
  }, [missing, router]);
  useEffect(() => {
    if (!menu) return;
    const esc = (e: KeyboardEvent) => { if (e.key === "Escape") setMenu(false); };
    document.addEventListener("keydown", esc);
    return () => document.removeEventListener("keydown", esc);
  }, [menu]);

  if (!gm.ready || missing) {
    return (
      <div className="gm-page" aria-busy="true">
        <div className="gm-skel" style={{ height: 40, width: 260 }} />
        <div className="gm-cols gm-cols-4">{[0, 1, 2, 3].map((i) => <div key={i} className="gm-skel" style={{ height: 112 }} />)}</div>
        <div className="gm-skel" style={{ height: 340 }} />
      </div>
    );
  }
  const { org, role, user, data } = gm as Required<typeof gm>;
  const plan = PLANES[org.plan];
  const here = NAV.find((n) => n.href === path);
  const shut = () => setMenu(false);

  return (
    <RangeProvider key={org.id} today={data.today}>
      <SearchCtx.Provider value={search}>
        <div className={`gm-app ${menu ? "is-menu" : ""}`}>
          <aside className="gm-side" id="gm-side" aria-label="Menú de la aplicación">
            <div className="gm-side-top">
              <Link href={APP} className="gm-side-logo" aria-label="GhostMetrics — resumen" onClick={shut}><Lockup className="is-stacked" /></Link>
              <button type="button" className="gm-icon-btn gm-side-x" aria-label="Cerrar menú" onClick={shut}><IcX /></button>
            </div>
            <OrgSelect org={org} userId={user.id} id="gm-org" />
            <nav aria-label="Aplicación"><NavLinks plan={plan} role={role} onNav={shut} /></nav>
            <div className="gm-side-foot">
              <div className="gm-side-user">
                <span className="gm-avatar sm">{initials(user.name)}</span>
                <span className="gm-side-label"><strong>{user.name}</strong><small>{ROLES[role].name} · {plan.name}</small></span>
              </div>
              <button type="button" className="gm-side-link gm-side-out" title="Cerrar sesión" onClick={() => { logout(); router.push(`${BASE}/login`); }}>
                <IcLogout /><span className="gm-side-label">Cerrar sesión</span>
              </button>
            </div>
          </aside>
          <button type="button" className="gm-scrim" aria-label="Cerrar menú" tabIndex={-1} onClick={shut} />
          <div className="gm-body">
            <header className="gm-top">
              <button type="button" className="gm-icon-btn gm-burger-app" aria-label="Abrir menú" aria-expanded={menu} aria-controls="gm-side" onClick={() => setMenu(true)}><IcMenu /></button>
              <div className="gm-top-title">
                <span>{here?.label ?? "GhostMetrics"}</span>
                <small>{org.name}</small>
              </div>
              <TopSearch />
              <div className="gm-top-org"><OrgSelect org={org} userId={user.id} id="gm-org-top" /></div>
              <span className="gm-top-spacer" />
              <Notifications data={data} plan={plan} />
              <UserMenu user={user} role={role} />
            </header>
            <main className="gm-page">{children}</main>
          </div>
        </div>
      </SearchCtx.Provider>
    </RangeProvider>
  );
}

export default function Shell({ children }: { children: React.ReactNode }) {
  return (
    <ToastProvider>
      <div className="gm-demobar" role="note">
        <span className="gm-demobar-tag">DEMO</span>
        <span>GhostMetrics es un producto ficticio. Los datos son simulados y lo que cambies se guarda solo en tu navegador.</span>
        <Link href={`${BASE}/caso`}>Ver caso de estudio</Link>
      </div>
      <Frame>{children}</Frame>
    </ToastProvider>
  );
}
