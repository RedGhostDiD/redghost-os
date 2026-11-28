// GhostMetrics — constants, plans, roles, permissions and formatting.
import type { Channel, PlanId, Role, SaleStatus } from "./types";

export const BASE = "/portafolio/ghost-metrics";
export const APP = `${BASE}/dashboard`;

export const MARCA = {
  nombre: "GhostMetrics",
  eslogan: "Tus datos. Tus decisiones.",
  ciudad: "Tepic, Nayarit",
  correo: "hola@ghostmetrics.demo",
};

/* ---------- plans ---------- */
export interface Plan {
  id: PlanId;
  name: string;
  price: number | null; // MXN per month, null = custom
  orgs: string;
  historyDays: number | null; // how far back queries may reach; data is never deleted
  analytics: boolean;
  compare: boolean;
  export: ("csv" | "pdf")[];
  users: boolean;
  customReports: boolean;
  features: string[];
}

export const PLANES: Record<PlanId, Plan> = {
  starter: {
    id: "starter", name: "Starter", price: 199, orgs: "1 negocio", historyDays: 30,
    analytics: false, compare: false, export: [], users: false, customReports: false,
    features: ["Un negocio", "Panel general", "Indicadores básicos", "Historial de 30 días", "Importación de ventas por CSV"],
  },
  professional: {
    id: "professional", name: "Professional", price: 499, orgs: "Hasta 3 negocios", historyDays: 365,
    analytics: true, compare: false, export: ["csv"], users: false, customReports: false,
    features: ["Hasta 3 negocios", "Reportes avanzados", "Exportación CSV", "Historial de 12 meses"],
  },
  business: {
    id: "business", name: "Business", price: 999, orgs: "Hasta 10 negocios", historyDays: null,
    analytics: true, compare: true, export: ["csv", "pdf"], users: true, customReports: true,
    features: ["Hasta 10 negocios", "Gestión de usuarios", "Reportes personalizados", "Comparación de periodos", "Exportación PDF y CSV"],
  },
  enterprise: {
    id: "enterprise", name: "Enterprise", price: null, orgs: "Negocios ilimitados", historyDays: null,
    analytics: true, compare: true, export: ["csv", "pdf"], users: true, customReports: true,
    features: ["Negocios ilimitados", "Acceso multiusuario avanzado", "Integraciones personalizadas", "Soporte prioritario"],
  },
};
export const PLAN_ORDER: PlanId[] = ["starter", "professional", "business", "enterprise"];

/* ---------- roles & permissions ---------- */
export const ROLES: Record<Role, { name: string; desc: string }> = {
  owner: { name: "Owner", desc: "Control completo del negocio" },
  admin: { name: "Admin", desc: "Administra información y usuarios" },
  analyst: { name: "Analyst", desc: "Consulta estadísticas y genera reportes" },
  viewer: { name: "Viewer", desc: "Consulta el resumen, ventas y productos" },
};
export const ROLE_ORDER: Role[] = ["owner", "admin", "analyst", "viewer"];

export type Action =
  | "analytics.view"
  | "reports.view"
  | "reports.export"
  | "sales.create"
  | "sales.import"
  | "sales.status"
  | "products.edit"
  | "members.view"
  | "members.manage"
  | "settings.edit"
  | "org.plan";

// One matrix for the whole app. The UI hides what a role can't do, and every
// mutation in store.ts checks it again — the same split as UI + RLS in production.
const MATRIX: Record<Action, Role[]> = {
  "analytics.view": ["owner", "admin", "analyst"],
  "reports.view": ["owner", "admin", "analyst"],
  "reports.export": ["owner", "admin", "analyst"],
  "sales.create": ["owner", "admin"],
  "sales.import": ["owner", "admin"],
  "sales.status": ["owner", "admin"],
  "products.edit": ["owner", "admin"],
  "members.view": ["owner", "admin"],
  "members.manage": ["owner", "admin"],
  "settings.edit": ["owner", "admin"],
  "org.plan": ["owner"],
};
export const can = (role: Role | undefined, action: Action) => !!role && MATRIX[action].includes(role);

/* ---------- labels ---------- */
export const ESTADOS: Record<SaleStatus, string> = {
  pagada: "Pagada",
  pendiente: "Pendiente",
  cancelada: "Cancelada",
  reembolsada: "Reembolsada",
};
export const CANALES: Record<Channel, string> = {
  tienda: "Tienda en línea",
  marketplace: "Marketplace",
  redes: "Redes sociales",
  mostrador: "Mostrador",
};
export const ZONAS: { id: string; name: string }[] = [
  { id: "America/Mazatlan", name: "Pacífico (Tepic, Mazatlán) · UTC−7" },
  { id: "America/Mexico_City", name: "Centro (CDMX, Guadalajara) · UTC−6" },
  { id: "America/Cancun", name: "Sureste (Cancún) · UTC−5" },
  { id: "America/Tijuana", name: "Noroeste (Tijuana) · con horario de verano" },
];

// Categorical series colors, validated for the dark surface (CVD ΔE ≥ 7.4).
// Index = fixed order; colors follow the entity, never its rank.
export const SERIE = ["#139FB5", "#7E5FE0", "#C27A08", "#C9488B"];
export const SERIE_OTROS = "#59636C";

/* ---------- formatting ---------- */
const mxn = new Intl.NumberFormat("es-MX", { style: "currency", currency: "MXN", maximumFractionDigits: 0 });
const mxn2 = new Intl.NumberFormat("es-MX", { style: "currency", currency: "MXN", minimumFractionDigits: 2 });
const num = new Intl.NumberFormat("es-MX");
/** Centavos → "$1,234" (whole pesos, for KPIs and charts). */
export const pesos = (c: number) => mxn.format(Math.round(c / 100));
/** Centavos → "$1,234.50" (exact, for tables and receipts). */
export const pesos2 = (c: number) => mxn2.format(c / 100);
export const entero = (n: number) => num.format(n);
export const pct = (x: number, digits = 1) =>
  `${x > 0 ? "+" : x < 0 ? "−" : ""}${Math.abs(x * 100).toFixed(digits)} %`;
export const IVA = 0.16;
