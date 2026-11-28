// GhostMetrics — fictional SaaS (portfolio project RG-006). Shared types.
// Money is always integer centavos (MXN, before IVA). Never floats.

export type Role = "owner" | "admin" | "analyst" | "viewer";
export type PlanId = "starter" | "professional" | "business" | "enterprise";
export type SaleStatus = "pagada" | "pendiente" | "cancelada" | "reembolsada";
export type Channel = "tienda" | "marketplace" | "redes" | "mostrador";

export interface User {
  id: string;
  name: string;
  email: string;
}

export interface Org {
  id: string;
  name: string;
  giro: string;
  plan: PlanId;
  tz: string; // IANA zone, e.g. America/Mazatlan
  createdAt: string; // ISO instant
  seed?: number; // only seeded demo orgs have generated history
}

export interface Member {
  orgId: string;
  userId: string;
  role: Role;
  joinedAt?: string; // ISO instant
  invited?: boolean; // added by someone else and has not signed in yet
}

export interface Category {
  id: string;
  orgId: string;
  name: string;
}

export interface Product {
  id: string;
  orgId: string;
  categoryId: string;
  name: string;
  sku: string;
  price: number; // centavos, current list price
  active: boolean;
}

export interface SaleItem {
  productId: string;
  name: string; // snapshot at sale time
  categoryId: string; // snapshot at sale time
  qty: number;
  unitPrice: number; // centavos, snapshot at sale time
}

export interface Sale {
  id: string;
  orgId: string;
  folio: string;
  soldAt: string; // ISO instant (UTC)
  day: string; // YYYY-MM-DD in the org's time zone, derived from soldAt
  status: SaleStatus;
  channel: Channel;
  discount: number; // centavos, applied to the whole order
  items: SaleItem[];
  createdBy?: string;
}

export interface ReportRecord {
  id: string;
  orgId: string;
  kind: ReportKind;
  from: string;
  to: string;
  format: "csv" | "pdf";
  createdAt: string;
  createdBy: string;
}

export type ReportKind = "ventas" | "productos" | "categorias" | "diario";

export interface Range {
  from: string; // YYYY-MM-DD, inclusive, org-local
  to: string; // YYYY-MM-DD, inclusive, org-local
}
