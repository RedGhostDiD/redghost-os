// Spanish (Mexico) date formatting in the business's own time zone.
import { diaSemana } from "./motor";

const cache = new Map<string, Intl.DateTimeFormat>();
function f(tz: string, o: Intl.DateTimeFormatOptions) {
  const k = `${tz}|${JSON.stringify(o)}`;
  let x = cache.get(k);
  if (!x) { x = new Intl.DateTimeFormat("es-MX", { timeZone: tz, ...o }); cache.set(k, x); }
  return x;
}
/** "14:30" */
export const hora = (ms: number, tz: string) => f(tz, { hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).format(ms);
/** "sáb 28 nov" */
export const fechaCorta = (ms: number, tz: string) => f(tz, { weekday: "short", day: "numeric", month: "short" }).format(ms).replace(/\./g, "");
/** "sábado 28 de noviembre" */
export const fechaLarga = (ms: number, tz: string) => f(tz, { weekday: "long", day: "numeric", month: "long" }).format(ms);
/** "28/11/2026 14:30" */
export const fechaHora = (ms: number, tz: string) => f(tz, { day: "2-digit", month: "2-digit", year: "numeric", hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).format(ms);

const mediodia = (dia: string) => Date.parse(`${dia}T12:00:00Z`);
/** For a "YYYY-MM-DD" business day. */
export const diaCorto = (dia: string) => f("UTC", { weekday: "short", day: "numeric", month: "short" }).format(mediodia(dia)).replace(/\./g, "");
export const diaLargo = (dia: string) => f("UTC", { weekday: "long", day: "numeric", month: "long" }).format(mediodia(dia));
export const diaNum = (dia: string) => Number(dia.slice(8));
export const mesNombre = (dia: string) => f("UTC", { month: "long", year: "numeric" }).format(mediodia(dia));
export const semanaDe = (dia: string) => diaSemana(dia);
export const capital = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
/** "en 25 min", "hace 2 h" */
export function relativo(ms: number, ahora: number) {
  const m = Math.round((ms - ahora) / 60_000);
  const a = Math.abs(m);
  const t = a < 60 ? `${a} min` : a < 1440 ? `${Math.round(a / 60)} h` : `${Math.round(a / 1440)} d`;
  return m >= 0 ? `en ${t}` : `hace ${t}`;
}
export const minutosATexto = (min: number) => `${String(Math.floor(min / 60)).padStart(2, "0")}:${String(min % 60).padStart(2, "0")}`;
export const textoAMinutos = (t: string) => {
  const m = /^(\d{1,2}):(\d{2})$/.exec(t.trim());
  return m ? Number(m[1]) * 60 + Number(m[2]) : NaN;
};
