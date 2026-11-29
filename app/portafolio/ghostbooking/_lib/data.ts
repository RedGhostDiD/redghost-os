// GhostBooking — static data shared by the site, the public booking pages and
// the panel: plans, roles, the permission matrix (same rows as 002_rls.sql),
// status labels and formatters. No React here.
import type { Semanal } from "./motor";

export const BASE = "/portafolio/ghostbooking";
export const APP = `${BASE}/app`;
export const pub = (slug: string) => `${BASE}/b/${slug}`;

export const MARCA = {
  nombre: "GhostBooking",
  eslogan: "Tu tiempo, bajo control.",
  ciudad: "Tepic, Nayarit",
};

/* ---------------------------------------------------------------- types */

export type Modo = "staff" | "capacity";
export type PlanId = "starter" | "professional" | "business" | "enterprise";
export type Role = "owner" | "admin" | "manager" | "receptionist" | "employee" | "viewer";
export type Estado = "pending" | "confirmed" | "checked_in" | "in_service" | "completed" | "cancelled" | "no_show" | "expired";
export type Origen = "web" | "panel" | "phone" | "walk_in";
export type Sector = "barberia" | "restaurante" | "consultorio" | "otro";

export interface Tema {
  fondo: string;
  superficie: string;
  texto: string;
  tenue: string;
  acento: string;
  sobreAcento: string; // text on the accent color
  claro: boolean;
  foto?: string;
  fuente: "cinzel" | "dmserif" | "sans"; // title font of the public page
}
export interface Reglas {
  paso: number;          // grid step, minutes
  anticipacion: number;  // minimum notice, minutes
  diasMax: number;       // booking horizon, days
  confirmacion: "auto" | "manual";
  cancelarHoras: number; // free cancellation up to N hours before
  maxPersonas: number;   // capacity mode
}
export interface Org {
  id: string;
  slug: string;
  nombre: string;
  sector: Sector;
  modo: Modo;
  tz: string;
  plan: PlanId;
  direccion: string;
  telefono: string;
  descripcion: string;
  horario: Semanal[];
  reglas: Reglas;
  tema: Tema;
  recurso: { uno: string; varios: string }; // "Barbero" / "Mesa" / "Especialista"
  ticketPersona?: number; // capacity mode: average spend, for estimated revenue
  seed: boolean;
}
export interface Servicio {
  id: string;
  orgId: string;
  nombre: string;
  descripcion: string;
  minutos: number;
  buffer: number;
  precio: number; // MXN; 0 = no price shown (e.g. a table)
  activo: boolean;
  empleados?: string[]; // staff mode: who can do it (empty = everybody)
  zona?: string;        // capacity mode: only tables of this area
}
export interface Empleado {
  id: string;
  orgId: string;
  nombre: string;
  puesto: string;
  foto?: string;
  horario: Semanal[];
  descansos: Semanal[];
  activo: boolean;
}
export interface Mesa {
  id: string;
  orgId: string;
  nombre: string;
  zona: string;
  capacidad: number;
  activa: boolean;
}
export interface Cliente {
  id: string;
  orgId: string;
  nombre: string;
  telefono: string; // E.164, +52XXXXXXXXXX
  email?: string;
  notas?: string;
  creado: number;
}
export interface Cambio { estado: Estado; en: number; por: string; motivo?: string }
export interface Reserva {
  id: string;
  orgId: string;
  folio: string;
  servicioId: string;
  empleadoId?: string;
  mesaId?: string;
  clienteId: string;
  personas: number;
  desde: number;
  hasta: number;
  bloqueaHasta: number;
  estado: Estado;
  origen: Origen;
  notas?: string;
  creado: number;
  historial: Cambio[];
}
export interface Bloqueo {
  id: string;
  orgId: string;
  empleadoId?: string; // none = the whole business
  desde: number;
  hasta: number;
  motivo: string;
}
export interface Usuario { id: string; nombre: string; email: string }
export interface Miembro { userId: string; orgId: string; role: Role; empleadoId?: string }

/* ---------------------------------------------------------------- plans */

export interface Plan {
  id: PlanId;
  nombre: string;
  precio: number | null;
  empleados: number | null;
  reservasMes: number | null;
  sucursales: number | null;
  para: string;
  incluye: string[];
  destacado?: boolean;
}
export const PLANES: Record<PlanId, Plan> = {
  starter: {
    id: "starter", nombre: "Starter", precio: 149, empleados: 1, reservasMes: 100, sucursales: 1,
    para: "Para quien atiende solo.",
    incluye: ["1 empleado o recurso", "100 reservaciones al mes", "Página pública de reservas", "Recordatorios por correo"],
  },
  professional: {
    id: "professional", nombre: "Professional", precio: 349, empleados: 5, reservasMes: null, sucursales: 1, destacado: true,
    para: "Para negocios con equipo.",
    incluye: ["Hasta 5 empleados", "Reservaciones ilimitadas", "Recepción y lista de llegadas", "Roles y permisos", "Reportes del mes"],
  },
  business: {
    id: "business", nombre: "Business", precio: 699, empleados: 15, reservasMes: null, sucursales: 3,
    para: "Para negocios con varias áreas.",
    incluye: ["Hasta 15 empleados", "Hasta 3 sucursales", "Modo por capacidad (mesas, salas)", "Bitácora de cambios", "Soporte prioritario"],
  },
  enterprise: {
    id: "enterprise", nombre: "Enterprise", precio: null, empleados: null, reservasMes: null, sucursales: null,
    para: "Para cadenas y franquicias.",
    incluye: ["Empleados y sucursales a la medida", "Integraciones y API", "Dominio propio", "Acuerdo de nivel de servicio"],
  },
};
export const PLAN_LIST = Object.values(PLANES);

/* ---------------------------------------------------------------- roles (mirror of 002_rls.sql) */

export type Permiso =
  | "reservations.read" | "reservations.read_own" | "reservations.write" | "reservations.status"
  | "attendance.write" | "customers.read" | "customers.write" | "services.write" | "staff.write"
  | "schedule.block" | "reports.read" | "settings.write" | "members.write" | "billing.write" | "audit.read";

const TODOS: Permiso[] = [
  "reservations.read", "reservations.write", "reservations.status", "attendance.write", "customers.read", "customers.write",
  "services.write", "staff.write", "schedule.block", "reports.read", "settings.write", "members.write", "billing.write", "audit.read",
];
const MATRIZ: Record<Role, readonly Permiso[]> = {
  owner: TODOS,
  admin: TODOS.filter((p) => p !== "billing.write"),
  manager: ["reservations.read", "reservations.write", "reservations.status", "attendance.write", "customers.read", "customers.write", "staff.write", "schedule.block", "reports.read"],
  receptionist: ["reservations.read", "reservations.write", "reservations.status", "attendance.write", "customers.read", "customers.write"],
  employee: ["reservations.read_own", "reservations.status", "attendance.write"],
  viewer: ["reservations.read", "reports.read"],
};
export const can = (role: Role | undefined, p: Permiso) => !!role && MATRIZ[role].includes(p);

export const ROLES: Record<Role, { nombre: string; rango: number; resumen: string }> = {
  owner: { nombre: "Dueño", rango: 60, resumen: "Todo, incluido el plan" },
  admin: { nombre: "Administrador", rango: 50, resumen: "Todo menos el plan" },
  manager: { nombre: "Gerente", rango: 40, resumen: "Agenda, equipo y reportes" },
  receptionist: { nombre: "Recepción", rango: 30, resumen: "Agenda, llegadas y clientes" },
  employee: { nombre: "Empleado", rango: 20, resumen: "Solo sus propias citas" },
  viewer: { nombre: "Consulta", rango: 10, resumen: "Ver agenda y reportes" },
};

/* ---------------------------------------------------------------- statuses */

export const ESTADOS: Record<Estado, { nombre: string; tono: "green" | "cyan" | "red" | "orange" | "gray" }> = {
  pending: { nombre: "Pendiente", tono: "orange" },
  confirmed: { nombre: "Confirmada", tono: "green" },
  checked_in: { nombre: "Llegó", tono: "cyan" },
  in_service: { nombre: "En atención", tono: "cyan" },
  completed: { nombre: "Terminada", tono: "gray" },
  cancelled: { nombre: "Cancelada", tono: "red" },
  no_show: { nombre: "No llegó", tono: "red" },
  expired: { nombre: "Vencida", tono: "gray" },
};
/** Allowed transitions: the same state machine as set_reservation_status(). */
export const TRANSICIONES: Record<Estado, Estado[]> = {
  pending: ["confirmed", "cancelled", "expired"],
  confirmed: ["checked_in", "cancelled", "no_show"],
  checked_in: ["in_service", "completed", "cancelled"],
  in_service: ["completed"],
  completed: [],
  cancelled: [],
  no_show: [],
  expired: [],
};
/** Statuses that hold the slot. */
export const VIVOS: readonly Estado[] = ["pending", "confirmed", "checked_in", "in_service"];
export const ORIGENES: Record<Origen, string> = { web: "Página web", panel: "Panel", phone: "Teléfono", walk_in: "Sin cita" };

/* ---------------------------------------------------------------- formatters */

const mxn = new Intl.NumberFormat("es-MX", { style: "currency", currency: "MXN", maximumFractionDigits: 0 });
export const pesos = (n: number) => mxn.format(n);
export const entero = (n: number) => new Intl.NumberFormat("es-MX").format(n);
export const duracion = (min: number) => (min < 60 ? `${min} min` : `${Math.floor(min / 60)} h${min % 60 ? ` ${min % 60} min` : ""}`);
export const DIAS = ["Domingo", "Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado"];
export const DIAS_CORTOS = ["Dom", "Lun", "Mar", "Mié", "Jue", "Vie", "Sáb"];

/** Mexican phone → E.164 (+52 + 10 digits), or null. Same rule as gb.normalize_phone(). */
export function normalizarTelefono(raw: string): string | null {
  let d = raw.replace(/\D/g, "");
  if (d.length === 13 && d.startsWith("521")) d = d.slice(3);
  else if (d.length === 12 && d.startsWith("52")) d = d.slice(2);
  if (d.length === 10) return `+52${d}`;
  return /^\+[1-9]\d{7,14}$/.test(raw.trim()) ? raw.trim() : null;
}
export const telefonoBonito = (e164: string) => {
  const d = e164.replace(/^\+52/, "");
  return `${d.slice(0, 3)} ${d.slice(3, 6)} ${d.slice(6)}`;
};
export const iniciales = (nombre: string) =>
  nombre.split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0]).join("").toUpperCase();
