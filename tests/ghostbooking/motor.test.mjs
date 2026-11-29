// GhostBooking availability engine. Run: node --test "tests/ghostbooking/*.test.mjs"
// (Node 23.6+ strips TypeScript types, so the engine is imported as is.)
import { test } from "node:test";
import assert from "node:assert/strict";
import {
  disponibilidad, validar, instante, etiqueta, restar, intersectar, unir, diaSemana, ventanasDelDia,
} from "../../app/portafolio/ghostbooking/_lib/motor.ts";

const TZ = "America/Mazatlan"; // Tepic: UTC-7, no DST since 2022
const DIA = "2026-12-01"; // a Tuesday
const H = (h, m = 0) => h * 60 + m;
const todos = (inicio, fin) => [0, 1, 2, 3, 4, 5, 6].map((dia) => ({ dia, inicio, fin }));
const at = (dia, h, m = 0, tz = TZ) => instante(dia, H(h, m), tz);
const lejos = Date.parse("2026-11-01T00:00:00Z"); // "now", well before DIA

const base = (over = {}) => ({
  dia: DIA, tz: TZ, ahora: lejos, negocio: todos(H(10), H(14)), paso: 15, anticipacion: 0, diasMax: 60,
  duracion: 30, buffer: 0, modo: "staff",
  candidatos: [{ id: "marco", nombre: "Marco", ocupado: [] }],
  ...over,
});
const horas = (q) => disponibilidad(q).map((h) => h.hora);

test("time zone: Tepic wall clock to UTC", () => {
  assert.equal(new Date(at(DIA, 10)).toISOString(), "2026-12-01T17:00:00.000Z");
  assert.equal(diaSemana(DIA), 2);
});

test("grid covers the window and the whole service must fit", () => {
  const h = horas(base());
  assert.equal(h[0], "10:00");
  assert.equal(h.at(-1), "13:30");
  assert.equal(h.length, 15);
  assert.equal(horas(base({ duracion: 75 })).at(-1), "12:45"); // 12:45 + 75 = 14:00
});

test("existing bookings and the buffer block overlapping starts", () => {
  const ocupado = [{ desde: at(DIA, 11), hasta: at(DIA, 11, 30) }];
  const h = horas(base({ buffer: 15, candidatos: [{ id: "marco", nombre: "Marco", ocupado }] }));
  assert.ok(h.includes("10:15"), "10:15–10:45 + 15 min buffer ends right at 11:00");
  assert.ok(!h.includes("10:30"), "10:30 + 30 + 15 would run into the 11:00 booking");
  assert.ok(!h.includes("11:00") && !h.includes("11:15"));
  assert.ok(h.includes("11:30"), "back to back after the booking is fine");
});

test("the buffer may run past closing time, the service may not", () => {
  const h = horas(base({ buffer: 15 }));
  assert.equal(h.at(-1), "13:30");
});

test("breaks and personal schedules are respected", () => {
  const c = {
    id: "ana", nombre: "Ana", ocupado: [],
    horario: todos(H(11), H(14)),
    descansos: todos(H(12), H(13)),
  };
  const h = horas(base({ candidatos: [c] }));
  assert.deepEqual(h, ["11:00", "11:15", "11:30", "13:00", "13:15", "13:30"]);
});

test("minimum notice and booking horizon", () => {
  const ahora = at(DIA, 11, 5);
  assert.equal(horas(base({ ahora, anticipacion: 60 }))[0], "12:15");
  assert.equal(horas(base({ ahora: at(DIA, 10) - 90 * 86_400_000, diasMax: 30 })).length, 0);
  assert.equal(horas(base({ ahora: at(DIA, 15) })).length, 0, "past times of today are not offered");
});

test('"anyone" puts the least booked employee first', () => {
  const marco = { id: "marco", nombre: "Marco", ocupado: [{ desde: at(DIA, 10), hasta: at(DIA, 11) }] };
  const kevin = { id: "kevin", nombre: "Kevin", ocupado: [] };
  const slot = disponibilidad(base({ candidatos: [marco, kevin] })).find((h) => h.hora === "12:00");
  assert.deepEqual(slot.candidatos, ["kevin", "marco"]);
  const t1100 = disponibilidad(base({ candidatos: [marco, kevin] })).find((h) => h.hora === "10:30");
  assert.deepEqual(t1100.candidatos, ["kevin"], "Marco is busy at 10:30");
});

test("capacity: smallest table that fits, no huge tables for small parties", () => {
  const mesa = (id, capacidad, ocupado = []) => ({ id, nombre: id, capacidad, ocupado });
  const mesas = [mesa("M8", 8), mesa("M2", 2), mesa("M4a", 4), mesa("M6", 6), mesa("M4b", 4, [{ desde: at(DIA, 10), hasta: at(DIA, 12) }])];
  const q = base({ modo: "capacity", personas: 3, duracion: 120, negocio: todos(H(10), H(16)), candidatos: mesas });
  const s = disponibilidad(q);
  assert.deepEqual(s.find((h) => h.hora === "10:00").candidatos, ["M4a", "M6"]);
  assert.deepEqual(s.find((h) => h.hora === "12:00").candidatos, ["M4a", "M4b", "M6"]);
  assert.ok(!s.some((h) => h.candidatos.includes("M8")), "8 seats for 3 people wastes 5 (> 4)");
  assert.ok(!s.some((h) => h.candidatos.includes("M2")));
});

test("overnight hours belong to the day they open", () => {
  // Friday 20:00 – Saturday 02:00, Saturday closed
  const negocio = [{ dia: 5, inicio: H(20), fin: H(26) }];
  const vie = "2026-12-04";
  const s = disponibilidad(base({ dia: vie, negocio, duracion: 60 }));
  assert.equal(s.at(-1).hora, "01:00");
  assert.equal(s.at(-1).min, H(25));
  assert.equal(new Date(s.at(-1).desde).toISOString(), "2026-12-05T08:00:00.000Z");
  assert.equal(disponibilidad(base({ dia: "2026-12-05", negocio, duracion: 60 })).length, 0, "Saturday does not offer Friday's tail again");
  assert.deepEqual(ventanasDelDia(negocio, "2026-12-05"), [{ inicio: 0, fin: H(2) }], "but the tail is still known for validation");
});

test("DST in Tijuana: the missing hour is never offered and durations stay real", () => {
  const tz = "America/Tijuana"; // spring forward 2026-03-08 02:00 -> 03:00
  const negocio = [{ dia: 6, inicio: H(22), fin: H(28) }]; // Saturday 22:00 – Sunday 04:00
  const s = disponibilidad(base({ dia: "2026-03-07", tz, negocio, duracion: 60, ahora: Date.parse("2026-03-01T00:00:00Z") }));
  const hs = s.map((h) => h.hora);
  assert.ok(!hs.some((h) => h.startsWith("02:")), "02:xx does not exist that night");
  assert.ok(hs.includes("01:30") && hs.includes("03:00"));
  const s130 = s.find((h) => h.hora === "01:30");
  assert.equal(s130.hasta - s130.desde, 60 * 60_000, "a 60 min service lasts 60 real minutes");
  assert.equal(new Date(s130.hasta).toISOString(), "2026-03-08T10:30:00.000Z"); // 03:30 PDT
});

test("validar re-checks a slot right before writing (race)", () => {
  const q = base();
  const slot = disponibilidad(q).find((h) => h.hora === "11:00");
  assert.equal(validar(q, slot.desde), "marco");
  const tomado = base({ candidatos: [{ id: "marco", nombre: "Marco", ocupado: [{ desde: slot.desde, hasta: slot.hasta }] }] });
  assert.equal(validar(tomado, slot.desde), null, "somebody else booked it in the meantime");
});

test("interval helpers", () => {
  assert.deepEqual(unir([{ desde: 5, hasta: 8 }, { desde: 0, hasta: 5 }]), [{ desde: 0, hasta: 8 }]);
  assert.deepEqual(restar([{ desde: 0, hasta: 10 }], [{ desde: 3, hasta: 4 }]), [{ desde: 0, hasta: 3 }, { desde: 4, hasta: 10 }]);
  assert.deepEqual(intersectar([{ desde: 0, hasta: 10 }], [{ desde: 5, hasta: 20 }]), [{ desde: 5, hasta: 10 }]);
  assert.equal(etiqueta(H(25, 30)), "01:30");
});
