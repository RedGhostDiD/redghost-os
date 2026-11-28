// Calendar math on org-local days ("YYYY-MM-DD" strings).
// A sale is stored as a UTC instant; which *day* it belongs to depends on the
// business's time zone. A sale at 7 pm in Tepic is already tomorrow in UTC, so
// grouping by UTC date would move every evening sale to the next day.

const fmtCache = new Map<string, Intl.DateTimeFormat>();
function parts(tz: string) {
  let f = fmtCache.get(tz);
  if (!f) {
    f = new Intl.DateTimeFormat("en-US", {
      timeZone: tz, hourCycle: "h23",
      year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", second: "2-digit",
    });
    fmtCache.set(tz, f);
  }
  return f;
}

interface Wall { y: number; m: number; d: number; h: number; mi: number; s: number }
function wall(instant: number, tz: string): Wall {
  const o: Record<string, number> = {};
  for (const p of parts(tz).formatToParts(new Date(instant))) if (p.type !== "literal") o[p.type] = Number(p.value);
  return { y: o.year, m: o.month, d: o.day, h: o.hour, mi: o.minute, s: o.second };
}

const pad = (n: number) => String(n).padStart(2, "0");
const dayOf = (w: Wall) => `${w.y}-${pad(w.m)}-${pad(w.d)}`;

/** The org-local calendar day of a UTC instant. */
export const localDay = (iso: string | number, tz: string) => dayOf(wall(typeof iso === "number" ? iso : Date.parse(iso), tz));
/** Org-local hour (0–23) and weekday (0 = Sunday). */
export function localClock(iso: string, tz: string) {
  const w = wall(Date.parse(iso), tz);
  return { hour: w.h, minute: w.mi, weekday: new Date(Date.UTC(w.y, w.m - 1, w.d)).getUTCDay() };
}
export const todayIn = (tz: string) => localDay(Date.now(), tz);

/** UTC instant for an org-local wall-clock time. Handles DST zones (Tijuana). */
export function zonedToUtc(day: string, minutes: number, tz: string): string {
  const [y, m, d] = day.split("-").map(Number);
  const target = Date.UTC(y, m - 1, d, 0, minutes);
  const offsetAt = (t: number) => {
    const w = wall(t, tz);
    return Date.UTC(w.y, w.m - 1, w.d, w.h, w.mi, w.s) - t;
  };
  let t = target - offsetAt(target);
  t = target - offsetAt(t); // second pass fixes guesses that land across a DST change
  return new Date(t).toISOString();
}

/* ---------- pure day arithmetic (no time zone involved) ---------- */
const toUtc = (day: string) => {
  const [y, m, d] = day.split("-").map(Number);
  return Date.UTC(y, m - 1, d);
};
const fromUtc = (t: number) => {
  const x = new Date(t);
  return `${x.getUTCFullYear()}-${pad(x.getUTCMonth() + 1)}-${pad(x.getUTCDate())}`;
};
export const addDays = (day: string, n: number) => fromUtc(toUtc(day) + n * 86_400_000);
/** Inclusive count of days from `from` to `to`. */
export const spanDays = (from: string, to: string) => Math.round((toUtc(to) - toUtc(from)) / 86_400_000) + 1;
export const weekdayOf = (day: string) => new Date(toUtc(day)).getUTCDay();
export const monthStart = (day: string) => `${day.slice(0, 8)}01`;
export function addMonths(day: string, n: number) {
  const [y, m] = day.split("-").map(Number);
  const x = new Date(Date.UTC(y, m - 1 + n, 1));
  return fromUtc(x.getTime());
}
export const monthEnd = (day: string) => addDays(addMonths(monthStart(day), 1), -1);
/** Monday of the ISO week containing `day`. */
export const weekStart = (day: string) => addDays(day, -((weekdayOf(day) + 6) % 7));
export const isDay = (s: string) => /^\d{4}-\d{2}-\d{2}$/.test(s) && fromUtc(toUtc(s)) === s;

/* ---------- display ---------- */
const MESES = ["ene", "feb", "mar", "abr", "may", "jun", "jul", "ago", "sep", "oct", "nov", "dic"];
const MESES_L = ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"];
export const DIAS = ["dom", "lun", "mar", "mié", "jue", "vie", "sáb"];
export const fechaCorta = (day: string) => `${Number(day.slice(8, 10))} ${MESES[Number(day.slice(5, 7)) - 1]}`;
export const fechaMedia = (day: string) => `${fechaCorta(day)} ${day.slice(0, 4)}`;
export const mesCorto = (day: string) => `${MESES[Number(day.slice(5, 7)) - 1]} ${day.slice(2, 4)}`;
export const mesLargo = (day: string) => `${MESES_L[Number(day.slice(5, 7)) - 1]} ${day.slice(0, 4)}`;
export const rangoTexto = (from: string, to: string) =>
  from.slice(0, 4) === to.slice(0, 4) ? `${fechaCorta(from)} – ${fechaMedia(to)}` : `${fechaMedia(from)} – ${fechaMedia(to)}`;
export function horaLocal(iso: string, tz: string) {
  const { hour, minute } = localClock(iso, tz);
  return `${pad(hour)}:${pad(minute)}`;
}
