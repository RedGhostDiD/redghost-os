"use client";

import { createContext, useCallback, useContext, useEffect, useRef, useState, useSyncExternalStore } from "react";
import { ESTADOS, type Estado } from "./data";
import { GBError } from "./store";

const noSub = () => () => {};
/** false during SSR and hydration, true afterwards. */
export const useMounted = () => useSyncExternalStore(noSub, () => true, () => false);

/* ---------------------------------------------------------------- icons (20 px grid, 1.6 stroke) */

type P = { className?: string };
const I = ({ d, className }: P & { d: string }) => (
  <svg viewBox="0 0 20 20" className={`gb-ic ${className ?? ""}`} fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d={d} />
  </svg>
);
export const IcHome = (p: P) => <I {...p} d="M3 9l7-6 7 6v8H3zM8 17v-5h4v5" />;
export const IcCalendar = (p: P) => <I {...p} d="M3 5h14v12H3zM3 9h14M7 3v4M13 3v4" />;
export const IcList = (p: P) => <I {...p} d="M7 5h10M7 10h10M7 15h10M3 5h.01M3 10h.01M3 15h.01" />;
export const IcDoor = (p: P) => <I {...p} d="M4 17V3h9v14M13 5h3v12M4 17h13M10 10h.01" />;
export const IcScissors = (p: P) => <I {...p} d="M5.5 7.5a2.5 2.5 0 100-5 2.5 2.5 0 000 5zM5.5 17.5a2.5 2.5 0 100-5 2.5 2.5 0 000 5zM7.5 6.5L17 15M7.5 13.5L17 5" />;
export const IcUsers = (p: P) => <I {...p} d="M7.5 9a3 3 0 100-6 3 3 0 000 6zM2 17c0-3 2.5-5 5.5-5s5.5 2 5.5 5M13 3.3a3 3 0 010 5.4M15 12.3c1.8.6 3 2.4 3 4.7" />;
export const IcUser = (p: P) => <I {...p} d="M10 9a3.5 3.5 0 100-7 3.5 3.5 0 000 7zM3 18c0-3.5 3-6 7-6s7 2.5 7 6" />;
export const IcSettings = (p: P) => <I {...p} d="M10 12.5a2.5 2.5 0 100-5 2.5 2.5 0 000 5zM16 10l1.6-1.2-1.5-2.6-1.9.6a6 6 0 00-1.6-.9L12.2 4H9.2l-.4 1.9a6 6 0 00-1.6.9l-1.9-.6-1.5 2.6L5.4 10l-1.6 1.2 1.5 2.6 1.9-.6c.5.4 1 .7 1.6.9l.4 1.9h3l.4-1.9c.6-.2 1.1-.5 1.6-.9l1.9.6 1.5-2.6z" />;
export const IcClock = (p: P) => <I {...p} d="M10 18a8 8 0 100-16 8 8 0 000 16zM10 6v4l3 2" />;
export const IcCheck = (p: P) => <I {...p} d="M4 10.5l4 4 8-9" />;
export const IcX = (p: P) => <I {...p} d="M5 5l10 10M15 5L5 15" />;
export const IcPlus = (p: P) => <I {...p} d="M10 4v12M4 10h12" />;
export const IcArrowR = (p: P) => <I {...p} d="M4 10h12M11 5l5 5-5 5" />;
export const IcArrowL = (p: P) => <I {...p} d="M16 10H4M9 5l-5 5 5 5" />;
export const IcChevL = (p: P) => <I {...p} d="M12 4l-6 6 6 6" />;
export const IcChevR = (p: P) => <I {...p} d="M8 4l6 6-6 6" />;
export const IcLock = (p: P) => <I {...p} d="M5 9h10v8H5zM7 9V6.5a3 3 0 016 0V9" />;
export const IcShield = (p: P) => <I {...p} d="M10 2l7 3v5c0 4-3 7-7 8-4-1-7-4-7-8V5z" />;
export const IcBell = (p: P) => <I {...p} d="M5 14V9a5 5 0 0110 0v5l1.5 2h-13zM8.5 18h3" />;
export const IcChart = (p: P) => <I {...p} d="M3 17h14M5 14V9M9 14V5M13 14v-3M17 14V7" />;
export const IcTable = (p: P) => <I {...p} d="M2 8h16M4 8v8M16 8v8M6 4h8l2 4H4z" />;
export const IcPin = (p: P) => <I {...p} d="M10 18s6-5.5 6-10a6 6 0 10-12 0c0 4.5 6 10 6 10zM10 10a2 2 0 100-4 2 2 0 000 4z" />;
export const IcPhone = (p: P) => <I {...p} d="M4 3h3l1.5 4-2 1.5a10 10 0 005 5l1.5-2 4 1.5v3a2 2 0 01-2 2A15 15 0 012 5a2 2 0 012-2z" />;
export const IcChat = (p: P) => <I {...p} d="M3 15V5a2 2 0 012-2h10a2 2 0 012 2v7a2 2 0 01-2 2H7l-4 3z" />;
export const IcGlobe = (p: P) => <I {...p} d="M10 18a8 8 0 100-16 8 8 0 000 16zM2 10h16M10 2c2.5 2.5 2.5 13.5 0 16M10 2c-2.5 2.5-2.5 13.5 0 16" />;
export const IcLogout = (p: P) => <I {...p} d="M8 17H4V3h4M13 14l4-4-4-4M17 10H8" />;
export const IcMenu = (p: P) => <I {...p} d="M3 6h14M3 10h14M3 14h14" />;
export const IcAlert = (p: P) => <I {...p} d="M10 3l8 14H2zM10 8v4M10 14.5h.01" />;
export const IcSearch = (p: P) => <I {...p} d="M9 15A6 6 0 109 3a6 6 0 000 12zM13.5 13.5L17 17" />;
export const IcBolt = (p: P) => <I {...p} d="M11 2L4 11h5l-1 7 7-9h-5z" />;
export const IcLayers = (p: P) => <I {...p} d="M10 2l8 4-8 4-8-4zM2 10l8 4 8-4M2 14l8 4 8-4" />;
export const IcEdit = (p: P) => <I {...p} d="M12.5 4.5l3 3L7 16H4v-3zM11 6l3 3" />;
export const IcDownload = (p: P) => <I {...p} d="M10 3v10M6 9l4 4 4-4M4 17h12" />;
export const IcTrash = (p: P) => <I {...p} d="M4 6h12M8 6V4h4v2M6 6l1 11h6l1-11" />;
export const IcWalk = (p: P) => <I {...p} d="M11 4.5a1.5 1.5 0 100-3 1.5 1.5 0 000 3zM8 18l2-5 3 2v3M7 9l3-3 3 3 2 1M10 6l-1 5" />;

/* ---------------------------------------------------------------- brand */

/** Calendar with a ghost hem: the slot is booked, nobody else can take it. */
export function Mark({ className }: P) {
  return (
    <svg viewBox="0 0 32 32" className={`gb-mark ${className ?? ""}`} aria-hidden="true">
      <path d="M6 4h20a3 3 0 013 3v20l-3.6-2.4L21.8 27l-3.6-2.4L14.6 27 11 24.6 7.4 27 3 24.6V7a3 3 0 013-3z" fill="#15191D" stroke="#22D3EE" strokeWidth="1.8" strokeLinejoin="round" />
      <path d="M3 10.5h26" stroke="#22D3EE" strokeWidth="1.8" />
      <path d="M10 2.5v4M22 2.5v4" stroke="#F5F5F5" strokeWidth="1.8" strokeLinecap="round" />
      <path d="M10.5 17l3.5 3.5 7.5-7.5" fill="none" stroke="#39D353" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
export function Lockup({ small }: { small?: boolean }) {
  return (
    <span className={`gb-lockup ${small ? "is-small" : ""}`}>
      <Mark />
      <span className="gb-lockup-text">Ghost<b>Booking</b></span>
    </span>
  );
}

/* ---------------------------------------------------------------- bits */

export function EstadoBadge({ estado }: { estado: Estado }) {
  const e = ESTADOS[estado];
  return <span className={`gb-badge is-${e.tono}`}><i aria-hidden="true" />{e.nombre}</span>;
}

export function Field({ label, error, hint, children, className }: { label: string; error?: string; hint?: string; children: React.ReactNode; className?: string }) {
  return (
    <label className={`gb-field ${className ?? ""}`}>
      <span>{label}</span>
      {children}
      {error ? <small className="gb-err" role="alert">{error}</small> : hint ? <small className="gb-hint">{hint}</small> : null}
    </label>
  );
}

export function Empty({ title, children, icon }: { title: string; children?: React.ReactNode; icon?: React.ReactNode }) {
  return (
    <div className="gb-empty">
      {icon ?? <IcCalendar />}
      <strong>{title}</strong>
      {children && <p>{children}</p>}
    </div>
  );
}

/** Modal built on <dialog>: focus trap, Escape and backdrop come from the browser. */
export function Modal({ open, onClose, title, children, wide }: { open: boolean; onClose: () => void; title: string; children: React.ReactNode; wide?: boolean }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (open && !d.open) d.showModal();
    if (!open && d.open) d.close();
  }, [open]);
  return (
    <dialog ref={ref} className={`gb-modal ${wide ? "is-wide" : ""}`} onClose={onClose} onClick={(e) => { if (e.target === ref.current) onClose(); }} aria-label={title}>
      {open && (
        <div className="gb-modal-box">
          <header className="gb-modal-head">
            <h2>{title}</h2>
            <button type="button" className="gb-icon-btn" onClick={onClose} aria-label="Cerrar"><IcX /></button>
          </header>
          {children}
        </div>
      )}
    </dialog>
  );
}

/* ---------------------------------------------------------------- toasts and actions */

type Toast = { id: number; msg: string; tone: "ok" | "bad" | "info" };
const ToastCtx = createContext<(msg: string, tone?: Toast["tone"]) => void>(() => {});
export const useToast = () => useContext(ToastCtx);

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [list, setList] = useState<Toast[]>([]);
  const seq = useRef(0);
  const push = useCallback((msg: string, tone: Toast["tone"] = "ok") => {
    const id = ++seq.current;
    setList((l) => [...l.slice(-2), { id, msg, tone }]);
    setTimeout(() => setList((l) => l.filter((t) => t.id !== id)), 4500);
  }, []);
  return (
    <ToastCtx.Provider value={push}>
      {children}
      <div className="gb-toasts" role="status" aria-live="polite">
        {list.map((t) => <div key={t.id} className={`gb-toast is-${t.tone}`}>{t.tone === "ok" ? <IcCheck /> : t.tone === "bad" ? <IcAlert /> : <IcBell />}{t.msg}</div>)}
      </div>
    </ToastCtx.Provider>
  );
}

type Res<T> = { ok: true; value: T } | { ok: false; fields?: Record<string, string>; code?: string };
/** Run a store action (sync or async); GBError becomes a toast plus field errors. */
export function useAction() {
  const toast = useToast();
  return useCallback(
    async <T,>(fn: () => T | Promise<T>, ok?: string): Promise<Res<T>> => {
      try {
        const value = await fn();
        if (ok) toast(ok, "ok");
        return { ok: true, value };
      } catch (e) {
        if (e instanceof GBError) { toast(e.message, "bad"); return { ok: false, fields: e.fields, code: e.code }; }
        console.error(e);
        toast("Algo salió mal. Intenta de nuevo.", "bad");
        return { ok: false };
      }
    },
    [toast],
  );
}
