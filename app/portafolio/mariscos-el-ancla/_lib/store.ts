"use client";

import { useMemo, useSyncExternalStore } from "react";
import { CATEGORIAS, HORARIO, MENU_BASE, type Platillo } from "./data";

// Simulated backend. The public site and the admin read the same store: menu
// edits and reservations live in the visitor's localStorage, so the demo needs
// no database and nobody sees anyone else's data. The `storage` event keeps
// several open tabs (site + admin) in sync. In production the same shapes move
// to tables (platillos, reservaciones) and these functions become API calls.

/* ---------- types ---------- */

export type EstadoReserva = "pendiente" | "confirmada" | "rechazada" | "llego" | "no-llego";

export const ESTADOS: Record<EstadoReserva, string> = {
  pendiente: "Pendiente",
  confirmada: "Confirmada",
  rechazada: "Rechazada",
  llego: "Llegó",
  "no-llego": "No llegó",
};

export interface Reserva {
  id: string;
  folio: string;
  fecha: string; // YYYY-MM-DD, local time
  hora: number; // minutes from midnight
  personas: number;
  nombre: string;
  telefono: string;
  zona: string;
  ocasion: string;
  notas: string;
  estado: EstadoReserva;
  creada: string;
  demo?: boolean;
}

interface Estado {
  menu: Record<string, Partial<Platillo>>; // edits over MENU_BASE
  nuevos: Platillo[]; // dishes added from the admin
  borrados: string[];
  reservas: Reserva[];
  estados: Record<string, EstadoReserva>; // status changes on seeded reservations
}

const KEY = "ma-ancla-v1";
const VACIO: Estado = { menu: {}, nuevos: [], borrados: [], reservas: [], estados: {} };

/* ---------- rules ---------- */

export const PASO = 30; // a table can be booked every 30 minutes
export const ULTIMA = 90; // last booking 90 minutes before closing
export const CUPO_POR_TURNO = 24; // seats bookable per slot; the rest is for walk-ins
export const MAX_PERSONAS = 12; // larger groups call by phone
export const TOLERANCIA = 15; // a confirmed table is held 15 min after the time
const DIAS_ADELANTE = 30;

/* ---------- dates ---------- */

const pad = (n: number) => String(n).padStart(2, "0");
export const fechaISO = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
export const deISO = (s: string) => {
  const [y, m, d] = s.split("-").map(Number);
  return new Date(y, m - 1, d);
};
export const hora = (min: number) => `${Math.floor(min / 60)}:${pad(min % 60)}`;
export const fechaLarga = (s: string) => deISO(s).toLocaleDateString("es-MX", { weekday: "long", day: "numeric", month: "long" });
export const fechaCorta = (s: string) => deISO(s).toLocaleDateString("es-MX", { weekday: "short", day: "numeric", month: "short" });

/** Open days from today on. */
export function proximosDias(desde = new Date()): string[] {
  const out: string[] = [];
  for (let i = 0; i < DIAS_ADELANTE; i++) {
    const d = new Date(desde.getFullYear(), desde.getMonth(), desde.getDate() + i);
    if (HORARIO[d.getDay()]) out.push(fechaISO(d));
  }
  return out;
}

/* ---------- store ---------- */

const listeners = new Set<() => void>();
const emit = () => listeners.forEach((l) => l());
function subscribe(cb: () => void) {
  listeners.add(cb);
  const on = (e: StorageEvent) => { if (e.key === KEY || e.key === null) cb(); };
  window.addEventListener("storage", on);
  return () => {
    listeners.delete(cb);
    window.removeEventListener("storage", on);
  };
}
const snapshot = () => { try { return localStorage.getItem(KEY); } catch { return null; } };
function leer(raw: string | null = snapshot()): Estado {
  if (!raw) return VACIO;
  try {
    const e = JSON.parse(raw) as Partial<Estado>;
    return { ...VACIO, ...e };
  } catch {
    return VACIO;
  }
}
function escribir(e: Estado): string | null {
  try {
    localStorage.setItem(KEY, JSON.stringify(e));
  } catch {
    return "El navegador no permitió guardar. Si subiste una foto, prueba con una más ligera.";
  }
  emit();
  return null;
}

/** Saved state; empty on the server so the first render matches. */
export function useEstado(): Estado {
  const raw = useSyncExternalStore(subscribe, snapshot, () => null);
  return useMemo(() => leer(raw), [raw]);
}

const noop = () => () => {};
/** False on the server and during hydration, true after. */
export const useMontado = () => useSyncExternalStore(noop, () => true, () => false);

/* ---------- menu ---------- */

export function menuDe(e: Estado): Platillo[] {
  return [...MENU_BASE, ...e.nuevos]
    .filter((p) => !e.borrados.includes(p.id))
    .map((p) => {
      const m = { ...p, ...e.menu[p.id] };
      // Edits saved before the menu got its current categories keep the base one.
      if (!CATEGORIAS.some((c) => c.id === m.categoria)) m.categoria = CATEGORIAS.some((c) => c.id === p.categoria) ? p.categoria : CATEGORIAS[0].id;
      return m;
    });
}

/** The live menu: base data on the server, base + admin edits in the browser. */
export function useMenu(): Platillo[] {
  const e = useEstado();
  return useMemo(() => menuDe(e), [e]);
}

export function guardarPlatillo(id: string, cambios: Partial<Platillo>): string | null {
  const e = leer();
  if (e.nuevos.some((p) => p.id === id)) {
    return escribir({ ...e, nuevos: e.nuevos.map((p) => (p.id === id ? { ...p, ...cambios } : p)) });
  }
  return escribir({ ...e, menu: { ...e.menu, [id]: { ...e.menu[id], ...cambios } } });
}

export function agregarPlatillo(categoria: string): string {
  const e = leer();
  const id = `p-${Date.now().toString(36)}`;
  const p: Platillo = { id, categoria, nombre: "Platillo nuevo", desc: "", precio: 100, foto: null, disponible: false };
  escribir({ ...e, nuevos: [...e.nuevos, p] });
  return id;
}

export function borrarPlatillo(id: string) {
  const e = leer();
  const { [id]: _, ...menu } = e.menu;
  void _;
  escribir({ ...e, menu, nuevos: e.nuevos.filter((p) => p.id !== id), borrados: MENU_BASE.some((p) => p.id === id) ? [...e.borrados, id] : e.borrados });
}

export function restaurarMenu() {
  const e = leer();
  escribir({ ...e, menu: {}, nuevos: [], borrados: [] });
}

/** Shrinks an uploaded photo so it fits in localStorage (about 60–120 KB). */
export function fotoComoDataURL(file: File, lado = 900): Promise<string> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      const k = Math.min(1, lado / Math.max(img.width, img.height));
      const c = document.createElement("canvas");
      c.width = Math.round(img.width * k);
      c.height = Math.round(img.height * k);
      c.getContext("2d")?.drawImage(img, 0, 0, c.width, c.height);
      URL.revokeObjectURL(url);
      resolve(c.toDataURL("image/webp", 0.72));
    };
    img.onerror = () => { URL.revokeObjectURL(url); reject(new Error("No se pudo leer la imagen.")); };
    img.src = url;
  });
}

/* ---------- seeded demo reservations ---------- */

function rng(seed: string) {
  let h = 2166136261;
  for (const c of seed) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  return () => {
    h = Math.imul(h ^ (h >>> 15), 2246822507);
    h = Math.imul(h ^ (h >>> 13), 3266489909);
    return ((h ^= h >>> 16) >>> 0) / 4294967296;
  };
}
const NOMBRES = ["Familia Ramírez", "Laura Medina", "Jorge Castañeda", "Ana Sofía Ruiz", "Héctor Ibarra", "Paty Lozano", "Familia Ortega", "Ricardo Peña", "Mónica Salas", "Beto Carrillo", "Familia Navarro", "Claudia Rentería"];
const NOTAS = ["", "", "", "Traemos silla para bebé", "Es cumpleaños de mi mamá", "Mesa lejos de la bocina, por favor", "", "Uno de nosotros es alérgico al camarón"];

function semilla(fecha: string): Reserva[] {
  const h = HORARIO[deISO(fecha).getDay()];
  if (!h) return [];
  const r = rng(`ancla-${fecha}`);
  const finde = [0, 5, 6].includes(deISO(fecha).getDay());
  const n = (finde ? 6 : 3) + Math.floor(r() * 3);
  const turnos = Math.floor((h.cierra - ULTIMA - h.abre) / PASO) + 1;
  const hoy = fechaISO(new Date());
  const out: Reserva[] = [];
  for (let k = 0; k < n; k++) {
    // lunch rush: weight the slots toward 14:00–16:00
    const t = Math.min(turnos - 1, Math.floor((r() * 0.6 + r() * 0.4) * turnos));
    const estado: EstadoReserva = fecha < hoy ? (r() < 0.85 ? "llego" : "no-llego") : r() < 0.55 ? "confirmada" : "pendiente";
    out.push({
      id: `demo-${fecha}-${k}`,
      folio: `ANC-${String(1000 + Math.floor(r() * 8999))}`,
      fecha,
      hora: h.abre + t * PASO,
      personas: 2 + Math.floor(r() * (finde ? 7 : 4)),
      nombre: NOMBRES[Math.floor(r() * NOMBRES.length)],
      telefono: "311 000 00" + String(10 + Math.floor(r() * 89)),
      zona: r() < 0.5 ? "terraza" : "salon",
      ocasion: "",
      notas: NOTAS[Math.floor(r() * NOTAS.length)],
      estado,
      creada: "",
      demo: true,
    });
  }
  return out;
}

/** All reservations for a date: seeded + the visitor's, with status changes applied. */
export function reservasDelDia(e: Estado, fecha: string): Reserva[] {
  return [...semilla(fecha), ...e.reservas.filter((x) => x.fecha === fecha)]
    .map((x) => (e.estados[x.id] ? { ...x, estado: e.estados[x.id] } : x))
    .sort((a, b) => a.hora - b.hora || a.folio.localeCompare(b.folio));
}

/* ---------- availability ---------- */

const ocupaLugar = (x: Reserva) => x.estado !== "rechazada" && x.estado !== "no-llego";

export interface Turno { hora: number; libres: number }

/** Every bookable slot for a date with the seats still free. Past slots of today are left out. */
export function turnos(e: Estado, fecha: string, ahora = new Date()): Turno[] {
  const h = HORARIO[deISO(fecha).getDay()];
  if (!h) return [];
  const lista = reservasDelDia(e, fecha).filter(ocupaLugar);
  const minimo = fecha === fechaISO(ahora) ? ahora.getHours() * 60 + ahora.getMinutes() + 60 : 0;
  const out: Turno[] = [];
  for (let t = h.abre; t <= h.cierra - ULTIMA; t += PASO) {
    if (t < minimo) continue;
    const usados = lista.filter((x) => x.hora === t).reduce((s, x) => s + x.personas, 0);
    out.push({ hora: t, libres: Math.max(0, CUPO_POR_TURNO - usados) });
  }
  return out;
}

export type Resultado = { ok: true; reserva: Reserva } | { ok: false; error: string; campo?: string };

/** Validates and saves a request as "pendiente". Re-checks the latest state so two tabs can't overbook a slot. */
export function crearReserva(d: {
  fecha: string; hora: number; personas: number; nombre: string; telefono: string; zona: string; ocasion: string; notas: string;
}): Resultado {
  if (!d.fecha) return { ok: false, error: "Elige el día.", campo: "fecha" };
  if (!Number.isInteger(d.personas) || d.personas < 1) return { ok: false, error: "¿Para cuántas personas?", campo: "personas" };
  if (d.personas > MAX_PERSONAS) return { ok: false, error: `Para más de ${MAX_PERSONAS} personas llámanos y te armamos la mesa.`, campo: "personas" };
  if (d.hora < 0) return { ok: false, error: "Elige una hora.", campo: "hora" };
  if (d.nombre.trim().length < 2) return { ok: false, error: "Escribe tu nombre.", campo: "nombre" };
  if (d.telefono.replace(/\D/g, "").length < 10) return { ok: false, error: "Escribe un teléfono de 10 dígitos.", campo: "telefono" };

  const e = leer();
  const turno = turnos(e, d.fecha).find((t) => t.hora === d.hora);
  if (!turno) return { ok: false, error: "Elige una hora.", campo: "hora" };
  if (turno.libres < d.personas) return { ok: false, error: "Ese horario ya no tiene lugar para tu grupo. Elige otra hora, por favor.", campo: "hora" };

  const propias = e.reservas.map((x) => Number(x.folio.slice(4))).filter(Number.isFinite);
  const reserva: Reserva = {
    id: `r-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`,
    folio: `ANC-${Math.max(9100, ...propias) + 1}`,
    fecha: d.fecha,
    hora: d.hora,
    personas: d.personas,
    nombre: d.nombre.trim().slice(0, 60),
    telefono: d.telefono.replace(/[^\d+ ]/g, "").slice(0, 20),
    zona: d.zona,
    ocasion: d.ocasion,
    notas: d.notas.trim().slice(0, 240),
    estado: "pendiente",
    creada: new Date().toISOString(),
  };
  const err = escribir({ ...e, reservas: [...e.reservas, reserva] });
  return err ? { ok: false, error: err } : { ok: true, reserva };
}

export function cambiarEstado(r: Reserva, estado: EstadoReserva) {
  const e = leer();
  if (r.demo) escribir({ ...e, estados: { ...e.estados, [r.id]: estado } });
  else escribir({ ...e, reservas: e.reservas.map((x) => (x.id === r.id ? { ...x, estado } : x)) });
}

/** Looks up one of the visitor's own reservations by folio (the confirmation screen and "consulta tu reserva"). */
export function buscarReserva(e: Estado, folio: string): Reserva | null {
  const f = folio.trim().toUpperCase();
  return e.reservas.find((x) => x.folio === f) ?? null;
}

export function reiniciarDemo() {
  try { localStorage.removeItem(KEY); } catch {}
  emit();
}
