// GhostBooking — availability engine. Pure TypeScript, no imports, so the same
// file runs in the browser (demo), on the server (production) and under
// `node --test` (tests/ghostbooking). Erasable syntax only.
//
// Model:
//  · Weekly windows are wall-clock minutes from the local midnight of the day
//    they open. `fin` may pass 1440: a bar open 18:00–02:00 is {1080, 1560}.
//  · Everything that is booked or blocked is an instant range in epoch ms.
//  · A start time is offered for a candidate when [start, start+duration)
//    fits inside one of the candidate's windows and [start, start+duration+buffer)
//    does not touch anything busy. The buffer may run past closing time.
//  · The engine suggests; the database decides (exclusion constraints).

/* ---------------------------------------------------------------- time zones */

const fmtCache = new Map<string, Intl.DateTimeFormat>();
function fmt(tz: string) {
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

export interface Pared { y: number; m: number; d: number; h: number; mi: number }
/** Wall clock of an instant in a time zone. */
export function pared(ms: number, tz: string): Pared {
  const o: Record<string, number> = {};
  for (const p of fmt(tz).formatToParts(new Date(ms))) if (p.type !== "literal") o[p.type] = Number(p.value);
  return { y: o.year, m: o.month, d: o.day, h: o.hour, mi: o.minute };
}

const pad = (n: number) => String(n).padStart(2, "0");
const diaUtc = (dia: string) => {
  const [y, m, d] = dia.split("-").map(Number);
  return Date.UTC(y, m - 1, d);
};
export const sumarDias = (dia: string, n: number) => {
  const x = new Date(diaUtc(dia) + n * 86_400_000);
  return `${x.getUTCFullYear()}-${pad(x.getUTCMonth() + 1)}-${pad(x.getUTCDate())}`;
};
export const diaSemana = (dia: string) => new Date(diaUtc(dia)).getUTCDay();
export const diaLocal = (ms: number, tz: string) => {
  const w = pared(ms, tz);
  return `${w.y}-${pad(w.m)}-${pad(w.d)}`;
};

/** Instant (epoch ms) of a wall-clock time: `min` minutes after local midnight of `dia`. */
export function instante(dia: string, min: number, tz: string): number {
  const target = diaUtc(dia) + min * 60_000;
  const offset = (t: number) => {
    const w = pared(t, tz);
    return Date.UTC(w.y, w.m - 1, w.d, w.h, w.mi) - Math.floor(t / 60_000) * 60_000;
  };
  let t = target - offset(target);
  t = target - offset(t); // second pass: guesses that land across a DST change
  return t;
}

/** Does that wall-clock minute exist? (it doesn't inside a spring-forward gap) */
export function existe(dia: string, min: number, tz: string) {
  const t = instante(dia, min, tz);
  const w = pared(t, tz);
  const real = Math.round((Date.UTC(w.y, w.m - 1, w.d, w.h, w.mi) - diaUtc(dia)) / 60_000);
  return real === min;
}

/** "HH:MM" for a wall-clock minute of the day; minutes past 1440 wrap. */
export const etiqueta = (min: number) => `${pad(Math.floor((((min % 1440) + 1440) % 1440) / 60))}:${pad(min % 60)}`;

/* ---------------------------------------------------------------- intervals */

export interface Intervalo { desde: number; hasta: number } // [desde, hasta) epoch ms
export interface Semanal { dia: number; inicio: number; fin: number } // weekday 0 = Sunday

/** Wall-clock windows that touch `dia`: the day's own plus the overnight tail of the day before. */
export function ventanasDelDia(semana: readonly Semanal[], dia: string): { inicio: number; fin: number }[] {
  const hoy = diaSemana(dia);
  const ayer = (hoy + 6) % 7;
  const out: { inicio: number; fin: number }[] = [];
  for (const v of semana) {
    if (v.dia === hoy) out.push({ inicio: v.inicio, fin: v.fin });
    if (v.dia === ayer && v.fin > 1440) out.push({ inicio: 0, fin: v.fin - 1440 });
  }
  return unir(out.map((v) => ({ desde: v.inicio, hasta: v.fin }))).map((v) => ({ inicio: v.desde, fin: v.hasta }));
}

/** Merge overlapping or touching intervals. */
export function unir(xs: readonly Intervalo[]): Intervalo[] {
  const s = xs.filter((x) => x.hasta > x.desde).sort((a, b) => a.desde - b.desde);
  const out: Intervalo[] = [];
  for (const x of s) {
    const last = out[out.length - 1];
    if (last && x.desde <= last.hasta) last.hasta = Math.max(last.hasta, x.hasta);
    else out.push({ ...x });
  }
  return out;
}

export function intersectar(a: readonly Intervalo[], b: readonly Intervalo[]): Intervalo[] {
  const out: Intervalo[] = [];
  for (const x of a) for (const y of b) {
    const desde = Math.max(x.desde, y.desde);
    const hasta = Math.min(x.hasta, y.hasta);
    if (hasta > desde) out.push({ desde, hasta });
  }
  return unir(out);
}

export function restar(a: readonly Intervalo[], b: readonly Intervalo[]): Intervalo[] {
  let out = unir(a);
  for (const y of unir(b)) {
    const next: Intervalo[] = [];
    for (const x of out) {
      if (y.hasta <= x.desde || y.desde >= x.hasta) { next.push(x); continue; }
      if (y.desde > x.desde) next.push({ desde: x.desde, hasta: y.desde });
      if (y.hasta < x.hasta) next.push({ desde: y.hasta, hasta: x.hasta });
    }
    out = next;
  }
  return out;
}

export const choca = (x: Intervalo, ys: readonly Intervalo[]) => ys.some((y) => x.desde < y.hasta && y.desde < x.hasta);
const dentro = (x: Intervalo, ys: readonly Intervalo[]) => ys.some((y) => x.desde >= y.desde && x.hasta <= y.hasta);

/** Weekly wall-clock windows of a day, as instant ranges. */
export function semanalAInstantes(semana: readonly Semanal[], dia: string, tz: string): Intervalo[] {
  return ventanasDelDia(semana, dia).map((v) => ({ desde: instante(dia, v.inicio, tz), hasta: instante(dia, v.fin, tz) }));
}

/* ---------------------------------------------------------------- the engine */

export interface Candidato {
  id: string;
  nombre: string;
  /** staff: working hours; capacity: leave empty to use business hours */
  horario?: readonly Semanal[];
  descansos?: readonly Semanal[];
  /** live reservations [starts_at, blocks_until) and one-off blocks */
  ocupado: readonly Intervalo[];
  /** capacity mode only */
  capacidad?: number;
}

export interface Consulta {
  dia: string;                    // business-local day "YYYY-MM-DD"
  tz: string;                     // IANA zone of the branch
  ahora: number;                  // epoch ms
  negocio: readonly Semanal[];    // business hours
  bloqueos?: readonly Intervalo[]; // business-wide blocks (holiday, event)
  paso: number;                   // grid step, minutes
  anticipacion: number;           // minimum notice, minutes
  diasMax: number;                // booking horizon, days
  duracion: number;               // service minutes
  buffer: number;                 // cleanup/prep minutes after the service
  modo: "staff" | "capacity";
  candidatos: readonly Candidato[];
  personas?: number;              // capacity mode
  maxDesperdicio?: number;        // capacity mode: skip tables this many seats too big (default 4)
}

export interface Horario {
  min: number;          // wall-clock minute of `dia` (may pass 1440 for overnight)
  hora: string;         // "HH:MM"
  desde: number;        // instant start
  hasta: number;        // instant end of the service
  bloqueaHasta: number; // end + buffer
  candidatos: string[]; // ids that can take it, best first
}

/** Minutes booked for a candidate within a range: used to spread work evenly. */
export const carga = (c: Candidato, rango: Intervalo) =>
  intersectar(c.ocupado, [rango]).reduce((s, x) => s + (x.hasta - x.desde), 0) / 60_000;

export function disponibilidad(q: Consulta): Horario[] {
  const { dia, tz } = q;
  const abierto = restar(semanalAInstantes(q.negocio, dia, tz), q.bloqueos ?? []);
  if (!abierto.length) return [];

  const desdeMin = q.ahora + q.anticipacion * 60_000;
  const hastaMax = q.ahora + q.diasMax * 86_400_000;
  const dur = q.duracion * 60_000;
  const buf = q.buffer * 60_000;

  // who can serve, with their own free windows for the day
  let lista = [...q.candidatos];
  if (q.modo === "capacity") {
    const n = q.personas ?? 1;
    const holgura = q.maxDesperdicio ?? 4;
    lista = lista
      .filter((c) => (c.capacidad ?? 1) >= n && (c.capacidad ?? 1) - n <= holgura)
      .sort((a, b) => (a.capacidad ?? 1) - (b.capacidad ?? 1) || a.nombre.localeCompare(b.nombre, "es"));
  } else {
    const jornada = { desde: instante(dia, 0, tz), hasta: instante(sumarDias(dia, 1), 0, tz) };
    lista.sort((a, b) => carga(a, jornada) - carga(b, jornada) || a.nombre.localeCompare(b.nombre, "es"));
  }
  const libres = lista.map((c) => {
    let v = abierto;
    if (c.horario) v = intersectar(v, semanalAInstantes(c.horario, dia, tz));
    if (c.descansos?.length) v = restar(v, semanalAInstantes(c.descansos, dia, tz));
    return { c, ventanas: v, ocupado: [...c.ocupado, ...(q.bloqueos ?? [])] };
  });

  // The grid runs on wall-clock minutes of the business day and only on the
  // windows that OPEN that day: the 01:00 slot of a Friday-night shift belongs
  // to Friday (min 1500), so Saturday doesn't offer it a second time.
  const out: Horario[] = [];
  const propias = q.negocio.filter((v) => v.dia === diaSemana(dia));
  for (const v of propias) {
    const primero = Math.ceil(v.inicio / q.paso) * q.paso;
    for (let m = primero; m < v.fin; m += q.paso) {
      if (!existe(dia, m, tz)) continue; // spring-forward gap
      const desde = instante(dia, m, tz);
      if (desde < desdeMin || desde > hastaMax) continue;
      const servicio = { desde, hasta: desde + dur };
      const bloque = { desde, hasta: desde + dur + buf };
      const ids = libres.filter((x) => dentro(servicio, x.ventanas) && !choca(bloque, x.ocupado)).map((x) => x.c.id);
      if (ids.length) out.push({ min: m, hora: etiqueta(m), desde, hasta: servicio.hasta, bloqueaHasta: bloque.hasta, candidatos: ids });
    }
  }
  // one entry per instant (fall-back hour repeats wall times)
  const vistos = new Set<number>();
  return out.filter((h) => (vistos.has(h.desde) ? false : (vistos.add(h.desde), true))).sort((a, b) => a.desde - b.desde);
}

/** Re-check one exact slot right before writing (what create_public_reservation does). */
export function validar(q: Consulta, desde: number, candidatoId?: string): string | null {
  const h = disponibilidad({ ...q }).find((x) => x.desde === desde);
  if (!h) return null;
  if (candidatoId) return h.candidatos.includes(candidatoId) ? candidatoId : null;
  return h.candidatos[0] ?? null;
}
