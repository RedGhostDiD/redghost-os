"use client";

import Link from "next/link";
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import { APP, PLANES, pct } from "./data";
import { addDays, addMonths, isDay, monthEnd, monthStart, rangoTexto, spanDays } from "./dates";
import { IcCalendar, IcCheck, IcChevron, IcDown, IcLock, IcUp, IcX } from "./icons";
import { previousRange } from "./metrics";
import { clampRange, GMError, oldestDay } from "./store";
import type { PlanId, Range } from "./types";

const noSub = () => () => {};
/** false during SSR and hydration, true afterwards. */
export const useMounted = () => useSyncExternalStore(noSub, () => true, () => false);
/** The URL query string, read without forcing a Suspense boundary. */
export const useSearch = () => useSyncExternalStore(noSub, () => window.location.search, () => "");

/** Close a popover on outside click or Escape. */
export function useDismiss(open: boolean, close: () => void, ref: React.RefObject<HTMLElement | null>) {
  useEffect(() => {
    if (!open) return;
    const down = (e: MouseEvent) => { if (!ref.current?.contains(e.target as Node)) close(); };
    const esc = (e: KeyboardEvent) => { if (e.key === "Escape") close(); };
    document.addEventListener("mousedown", down);
    document.addEventListener("keydown", esc);
    return () => { document.removeEventListener("mousedown", down); document.removeEventListener("keydown", esc); };
  }, [open, close, ref]);
}

/* ---------- toasts ---------- */
type Toast = { id: number; msg: string; tone: "ok" | "bad" | "info" };
const ToastCtx = createContext<(msg: string, tone?: Toast["tone"]) => void>(() => {});
export const useToast = () => useContext(ToastCtx);

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [list, setList] = useState<Toast[]>([]);
  const seq = useRef(0);
  const push = useCallback((msg: string, tone: Toast["tone"] = "ok") => {
    const id = ++seq.current;
    setList((l) => [...l.slice(-2), { id, msg, tone }]);
    setTimeout(() => setList((l) => l.filter((t) => t.id !== id)), 4200);
  }, []);
  return (
    <ToastCtx.Provider value={push}>
      {children}
      <div className="gm-toasts" role="status" aria-live="polite">
        {list.map((t) => <div key={t.id} className={`gm-toast ${t.tone}`}>{t.msg}</div>)}
      </div>
    </ToastCtx.Provider>
  );
}

/** Run a store action; show its GMError as a toast and return field errors. */
export function useAction() {
  const toast = useToast();
  return useCallback(
    <T,>(fn: () => T, ok?: string): { ok: true; value: T } | { ok: false; fields?: Record<string, string> } => {
      try {
        const value = fn();
        if (ok) toast(ok, "ok");
        return { ok: true, value };
      } catch (e) {
        if (e instanceof GMError) { toast(e.message, "bad"); return { ok: false, fields: e.fields }; }
        console.error(e);
        toast("Algo salió mal. Intenta de nuevo.", "bad");
        return { ok: false };
      }
    },
    [toast],
  );
}

/* ---------- period selection (shared by every dashboard page) ---------- */
export type Preset = "7d" | "30d" | "90d" | "12m" | "mes" | "mesant" | "custom";
export const PRESETS: { id: Preset; label: string }[] = [
  { id: "7d", label: "Últimos 7 días" },
  { id: "30d", label: "Últimos 30 días" },
  { id: "90d", label: "Últimos 90 días" },
  { id: "12m", label: "Últimos 12 meses" },
  { id: "mes", label: "Este mes" },
  { id: "mesant", label: "Mes anterior" },
];
export const PRESET_PREF = "gm-pref-period";

export function presetRange(p: Preset, today: string, custom?: Range): Range {
  switch (p) {
    case "7d": return { from: addDays(today, -6), to: today };
    case "30d": return { from: addDays(today, -29), to: today };
    case "90d": return { from: addDays(today, -89), to: today };
    case "12m": return { from: addDays(today, -364), to: today };
    case "mes": return { from: monthStart(today), to: today };
    case "mesant": { const s = addMonths(monthStart(today), -1); return { from: s, to: monthEnd(s) }; }
    default: return custom ?? { from: addDays(today, -29), to: today };
  }
}

interface RangeState {
  preset: Preset;
  custom: Range;
  setPreset: (p: Preset) => void;
  setCustom: (r: Range) => void;
}
const RangeCtx = createContext<RangeState | null>(null);

export function RangeProvider({ children, today }: { children: React.ReactNode; today: string }) {
  // The shell renders only on the client, so the saved preference can be read here.
  const [preset, setPreset] = useState<Preset>(() => {
    const saved = typeof window === "undefined" ? null : localStorage.getItem(PRESET_PREF);
    return PRESETS.some((x) => x.id === saved) ? (saved as Preset) : "30d";
  });
  const [custom, setCustom] = useState<Range>({ from: addDays(today, -13), to: today });
  const v = useMemo(() => ({ preset, custom, setPreset, setCustom }), [preset, custom]);
  return <RangeCtx.Provider value={v}>{children}</RangeCtx.Provider>;
}

/** The effective range after the plan's history limit, plus its comparison. */
export function usePeriod(plan: PlanId, today: string) {
  const ctx = useContext(RangeCtx)!;
  const wanted = presetRange(ctx.preset, today, ctx.custom);
  const range = clampRange(wanted, plan, today);
  const clamped = range.from !== wanted.from;
  const prev = previousRange(range);
  return { ...ctx, range, prev, clamped, days: spanDays(range.from, range.to), compare: PLANES[plan].compare };
}

/** Dropdown period selector shared by the top bar and the reports page. */
export function PeriodPicker({ plan, today, align = "right" }: { plan: PlanId; today: string; align?: "left" | "right" }) {
  const p = usePeriod(plan, today);
  const min = oldestDay(plan, today);
  const allowed = (id: Preset) => !min || presetRange(id, today).from >= min;
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const close = useCallback(() => setOpen(false), []);
  useDismiss(open, close, ref);
  const label = p.preset === "custom" ? rangoTexto(p.range.from, p.range.to) : PRESETS.find((x) => x.id === p.preset)?.label;
  return (
    <div className="gm-pop" ref={ref}>
      <button type="button" className="gm-btn gm-btn-sm gm-period-btn" aria-haspopup="true" aria-expanded={open} onClick={() => setOpen((o) => !o)}>
        <IcCalendar className="gm-lock" /><span>{label}</span><IcChevron className="gm-chev" />
      </button>
      {open && (
        <div className={`gm-menu gm-menu-${align}`} role="group" aria-label="Periodo">
          {PRESETS.map((x) => {
            const ok = allowed(x.id);
            return (
              <button key={x.id} type="button" aria-pressed={p.preset === x.id} disabled={!ok} onClick={() => { p.setPreset(x.id); setOpen(false); }}
                title={ok ? undefined : `Tu plan ${PLANES[plan].name} consulta hasta ${PLANES[plan].historyDays} días`}>
                {x.label}{!ok ? <IcLock className="gm-lock gm-menu-end" /> : p.preset === x.id ? <IcCheck className="gm-lock gm-menu-end gm-cyan" /> : null}
              </button>
            );
          })}
          <hr />
          <p className="gm-menu-h">Personalizado</p>
          <div className="gm-range-custom">
            <label className="sr-only" htmlFor="gm-from">Desde</label>
            <input id="gm-from" className="gm-input" type="date" value={p.custom.from} min={min ?? undefined} max={today}
              onChange={(e) => { if (!isDay(e.target.value)) return; p.setCustom({ from: e.target.value, to: e.target.value > p.custom.to ? e.target.value : p.custom.to }); p.setPreset("custom"); }} />
            <span className="gm-dim">a</span>
            <label className="sr-only" htmlFor="gm-to">Hasta</label>
            <input id="gm-to" className="gm-input" type="date" value={p.custom.to} min={min ?? undefined} max={today}
              onChange={(e) => { if (!isDay(e.target.value)) return; p.setCustom({ from: e.target.value < p.custom.from ? e.target.value : p.custom.from, to: e.target.value }); p.setPreset("custom"); }} />
          </div>
        </div>
      )}
    </div>
  );
}

export function RangeNote({ plan, today }: { plan: PlanId; today: string }) {
  const p = usePeriod(plan, today);
  return (
    <p className="gm-range-note">
      <b>{rangoTexto(p.range.from, p.range.to)}</b> · {p.days} {p.days === 1 ? "día" : "días"}
      {p.compare ? <> · comparado con <b>{rangoTexto(p.prev.from, p.prev.to)}</b></> : null}
      {p.clamped && <> · recortado a tu historial de {PLANES[plan].historyDays} días</>}
    </p>
  );
}

/* ---------- small pieces ---------- */
export function Delta({ value, invert = false }: { value: number | null; invert?: boolean }) {
  if (value === null) return <span className="gm-delta is-flat" title="Sin datos en el periodo anterior">sin base</span>;
  const good = invert ? value < 0 : value > 0;
  const flat = Math.abs(value) < 0.0005;
  const cls = flat ? "is-flat" : good ? "is-up" : "is-down";
  return (
    <span className={`gm-delta ${cls}`}>
      {!flat && (value > 0 ? <IcUp /> : <IcDown />)}
      <span className="sr-only">{value > 0 ? "Subió" : "Bajó"} </span>
      {pct(value)}
    </span>
  );
}

export function Locked({ title, children, plan }: { title: string; children: React.ReactNode; plan?: PlanId }) {
  return (
    <div className="gm-locked">
      <IcLock />
      <h2 className="gm-h3">{title}</h2>
      <p>{children}</p>
      {plan && <Link className="gm-btn gm-btn-pri" href={`${APP}/configuracion#plan`}>Simular plan {PLANES[plan].name}</Link>}
    </div>
  );
}

export function Empty({ icon, title, children, action }: { icon?: React.ReactNode; title: string; children?: React.ReactNode; action?: React.ReactNode }) {
  return (
    <div className="gm-empty">
      {icon}
      <h3>{title}</h3>
      {children && <p>{children}</p>}
      {action}
    </div>
  );
}

export function Drawer({ title, onClose, children }: { title: string; onClose: () => void; children: React.ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const prev = document.activeElement as HTMLElement | null;
    ref.current?.querySelector<HTMLElement>("input, select, textarea, button:not(.gm-drawer-x)")?.focus();
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") onClose(); };
    window.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => { window.removeEventListener("keydown", onKey); document.body.style.overflow = ""; prev?.focus(); };
  }, [onClose]);
  return (
    <div className="gm-drawer-bg" onMouseDown={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div className="gm-drawer" role="dialog" aria-modal="true" aria-label={title} ref={ref}>
        <div className="gm-drawer-head">
          <h2>{title}</h2>
          <button type="button" className="gm-btn gm-btn-ghost gm-btn-sm gm-drawer-x" onClick={onClose} aria-label="Cerrar"><IcX className="gm-ic" /></button>
        </div>
        {children}
      </div>
    </div>
  );
}

export function Field({ label, error, children }: { label: string; error?: string; children: React.ReactNode }) {
  return (
    <label className="gm-field">
      <span>{label}</span>
      {children}
      {error && <span className="gm-err" role="alert">{error}</span>}
    </label>
  );
}

export const initials = (name: string) => name.split(/\s+/).slice(0, 2).map((w) => w[0]?.toUpperCase() ?? "").join("");

/** Sortable column header. */
export function SortTh<K extends string>({ k, label, sort, setSort, className }: { k: K; label: string; sort: { k: K; dir: 1 | -1 }; setSort: (s: { k: K; dir: 1 | -1 }) => void; className?: string }) {
  const active = sort.k === k;
  return (
    <th className={className} aria-sort={active ? (sort.dir === 1 ? "ascending" : "descending") : "none"}>
      <button type="button" className="gm-th-sort" data-active={active} onClick={() => setSort({ k, dir: active ? (sort.dir === 1 ? -1 : 1) : -1 })}>
        {label}{active ? (sort.dir === 1 ? " ↑" : " ↓") : ""}
      </button>
    </th>
  );
}

/** Quick period buttons for a chart header; they drive the same shared period. */
const QUICK: { id: Preset; label: string; long: string }[] = [
  { id: "7d", label: "7D", long: "Últimos 7 días" },
  { id: "30d", label: "30D", long: "Últimos 30 días" },
  { id: "90d", label: "90D", long: "Últimos 90 días" },
  { id: "12m", label: "1A", long: "Últimos 12 meses" },
];
export function PeriodTabs({ plan, today }: { plan: PlanId; today: string }) {
  const p = usePeriod(plan, today);
  const min = oldestDay(plan, today);
  return (
    <div className="gm-seg gm-seg-pill" role="group" aria-label="Periodo">
      {QUICK.map((x) => {
        const locked = !!min && presetRange(x.id, today).from < min;
        return (
          <button key={x.id} type="button" aria-pressed={p.preset === x.id} aria-label={x.long} disabled={locked}
            title={locked ? "Tu plan no incluye tanto historial" : x.long} onClick={() => p.setPreset(x.id)}>
            {x.label}
          </button>
        );
      })}
    </div>
  );
}
