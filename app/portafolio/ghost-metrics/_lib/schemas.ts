// Input validation (Zod). The same schemas guard forms and CSV imports.
import { z } from "zod";
import { isDay } from "./dates";

const nombre = z.string().trim().min(2, "Escribe al menos 2 caracteres").max(60, "Máximo 60 caracteres");
const correo = z.string().trim().toLowerCase().email("Correo no válido").max(120);
const dia = z.string().refine(isDay, "Fecha no válida (AAAA-MM-DD)");

export const RegistroSchema = z.object({
  name: nombre,
  email: correo,
  business: nombre,
  giro: z.string().trim().max(80).optional().default(""),
  plan: z.enum(["starter", "professional", "business"]),
});

export const SaleItemInput = z.object({
  productId: z.string().min(1, "Elige un producto"),
  qty: z.coerce.number().int("Cantidad entera").min(1, "Mínimo 1").max(999, "Máximo 999"),
});

export const SaleSchema = z.object({
  day: dia,
  time: z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/, "Hora no válida"),
  channel: z.enum(["tienda", "marketplace", "redes", "mostrador"]),
  status: z.enum(["pagada", "pendiente"]),
  discountPct: z.coerce.number().min(0, "No puede ser negativo").max(90, "Máximo 90 %"),
  items: z.array(SaleItemInput).min(1, "Agrega al menos un producto").max(30),
});

/** Pesos as typed by a person ("1,250.50", "$99") → integer centavos. */
export const pesosACentavos = z
  .string()
  .trim()
  .transform((s) => s.replace(/[$\s,]/g, ""))
  .refine((s) => /^\d{1,7}(\.\d{1,2})?$/.test(s), "Importe no válido")
  .transform((s) => Math.round(Number(s) * 100));

export const ProductSchema = z.object({
  name: nombre,
  sku: z.string().trim().min(1, "Escribe un SKU").max(24).regex(/^[A-Za-z0-9-]+$/, "Solo letras, números y guiones"),
  categoryId: z.string().min(1, "Elige una categoría"),
  price: pesosACentavos.refine((c) => c > 0, "El precio debe ser mayor a 0"),
});

export const MemberSchema = z.object({
  name: nombre,
  email: correo,
  role: z.enum(["admin", "analyst", "viewer"]),
});

export const OrgSchema = z.object({
  name: nombre,
  giro: z.string().trim().max(80),
  tz: z.string().min(1),
});

export const CsvRowSchema = z.object({
  fecha: dia,
  hora: z.string().trim().regex(/^([01]?\d|2[0-3]):[0-5]\d$/, "Hora no válida").optional().or(z.literal("")),
  folio: z.string().trim().min(1, "Falta el folio").max(30),
  producto: z.string().trim().min(1, "Falta el producto").max(80),
  categoria: z.string().trim().max(60).optional().or(z.literal("")),
  cantidad: z.coerce.number().int("Cantidad entera").min(1, "Cantidad mínima 1").max(999),
  precio_unitario: pesosACentavos.refine((c) => c > 0, "Precio debe ser mayor a 0"),
  estado: z
    .string()
    .trim()
    .toLowerCase()
    .pipe(z.enum(["pagada", "pendiente", "cancelada", "reembolsada"], { message: "Estado: pagada, pendiente, cancelada o reembolsada" }))
    .optional()
    .or(z.literal("")),
  canal: z
    .string()
    .trim()
    .toLowerCase()
    .pipe(z.enum(["tienda", "marketplace", "redes", "mostrador"], { message: "Canal: tienda, marketplace, redes o mostrador" }))
    .optional()
    .or(z.literal("")),
});

export type FieldErrors = Record<string, string>;
/** Flatten a Zod error into { field: first message }. */
export function fieldErrors(e: z.ZodError): FieldErrors {
  const out: FieldErrors = {};
  for (const i of e.issues) {
    const k = i.path.join(".") || "_";
    if (!out[k]) out[k] = i.message;
  }
  return out;
}
