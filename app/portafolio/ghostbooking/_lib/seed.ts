// GhostBooking — the three demo tenants and their history. Everything is
// generated from a fixed seed per calendar date, so a given day always has the
// same bookings (ids and folios are stable) and the window simply moves with
// "today". Statuses follow the clock: yesterday's confirmed visit is today's
// completed one.
import type { Bloqueo, Cliente, Empleado, Estado, Mesa, Miembro, Org, Reserva, Servicio, Usuario } from "./data";
import { diaLocal, instante, intersectar, restar, semanalAInstantes, sumarDias, type Intervalo, type Semanal } from "./motor";

const TZ = "America/Mazatlan"; // Tepic
const H = (h: number, m = 0) => h * 60 + m;
const dias = (ds: number[], inicio: number, fin: number): Semanal[] => ds.map((dia) => ({ dia, inicio, fin }));
const BC_IMG = "/portafolio/black-crown";
const MA_IMG = "/portafolio/mariscos-el-ancla";

/* ---------------------------------------------------------------- tenants */

export const DEMO_ORGS: Org[] = [
  {
    id: "org-bc", slug: "black-crown", nombre: "Black Crown Barber Club", sector: "barberia", modo: "staff", tz: TZ, plan: "professional",
    direccion: "Av. México 210, Centro, Tepic", telefono: "+523110000000",
    descripcion: "Barbería en el centro de Tepic. Cortes, fades y arreglo de barba con toalla caliente.",
    horario: [...dias([2, 3, 4, 5], H(10), H(20)), { dia: 6, inicio: H(9), fin: H(20) }, { dia: 0, inicio: H(10), fin: H(15) }],
    reglas: { paso: 15, anticipacion: 30, diasMax: 30, confirmacion: "auto", cancelarHoras: 2, maxPersonas: 1 },
    tema: { fondo: "#101010", superficie: "#1a1a1a", texto: "#f0ede7", tenue: "#a29d95", acento: "#c5a46d", sobreAcento: "#101010", claro: false, foto: `${BC_IMG}/hero.webp`, fuente: "cinzel" },
    recurso: { uno: "Barbero", varios: "Barberos" }, seed: true,
  },
  {
    id: "org-ma", slug: "mariscos-el-ancla", nombre: "Mariscos El Ancla", sector: "restaurante", modo: "capacity", tz: TZ, plan: "business",
    direccion: "Av. Insurgentes 845, Tepic", telefono: "+523110000001",
    descripcion: "Mariscos frescos al estilo Nayarit: zarandeado, aguachiles y ceviches. Salón y terraza.",
    horario: [...dias([2, 3, 4], H(11), H(18)), ...dias([5, 6, 0], H(10), H(19))],
    reglas: { paso: 30, anticipacion: 60, diasMax: 45, confirmacion: "manual", cancelarHoras: 3, maxPersonas: 8 },
    tema: { fondo: "#fbf9f3", superficie: "#ffffff", texto: "#102a43", tenue: "#52677c", acento: "#176b87", sobreAcento: "#ffffff", claro: true, foto: `${MA_IMG}/terraza-luces.webp`, fuente: "dmserif" },
    recurso: { uno: "Mesa", varios: "Mesas" }, ticketPersona: 290, seed: true,
  },
  {
    id: "org-dr", slug: "dental-rios", nombre: "Consultorio Dental Ríos", sector: "consultorio", modo: "staff", tz: TZ, plan: "professional",
    direccion: "Calle Durango 120 Nte., Col. Centro, Tepic", telefono: "+523110000002",
    descripcion: "Odontología general y ortodoncia. Consultas con cita, sin filas.",
    horario: [...dias([1, 2, 3, 4, 5], H(9), H(19)), { dia: 6, inicio: H(9), fin: H(14) }],
    reglas: { paso: 15, anticipacion: 120, diasMax: 60, confirmacion: "auto", cancelarHoras: 24, maxPersonas: 1 },
    tema: { fondo: "#f3f7f7", superficie: "#ffffff", texto: "#0f2f35", tenue: "#536c72", acento: "#0e7480", sobreAcento: "#ffffff", claro: true, fuente: "sans" },
    recurso: { uno: "Especialista", varios: "Especialistas" }, seed: true,
  },
];

export const SEED_SERVICIOS: Servicio[] = [
  // Black Crown — same prices and times as its own site
  { id: "bc-clasico", orgId: "org-bc", nombre: "Corte clásico", descripcion: "Tijera y máquina, lavado y peinado con producto.", minutos: 40, buffer: 5, precio: 150, activo: true },
  { id: "bc-fade", orgId: "org-bc", nombre: "Fade / Degradado", descripcion: "Bajo, medio o alto, con contorno a navaja.", minutos: 45, buffer: 5, precio: 180, activo: true },
  { id: "bc-corte-barba", orgId: "org-bc", nombre: "Corte + barba", descripcion: "Corte a elección y barba con toalla caliente.", minutos: 60, buffer: 10, precio: 250, activo: true },
  { id: "bc-barba", orgId: "org-bc", nombre: "Perfilado de barba", descripcion: "Forma, volumen y líneas definidas.", minutos: 25, buffer: 5, precio: 100, activo: true },
  { id: "bc-ceja", orgId: "org-bc", nombre: "Diseño de ceja", descripcion: "Limpieza y forma natural.", minutos: 15, buffer: 0, precio: 50, activo: true },
  { id: "bc-infantil", orgId: "org-bc", nombre: "Corte infantil", descripcion: "Hasta 12 años.", minutos: 30, buffer: 5, precio: 120, activo: true, empleados: ["bc-marco", "bc-andres"] },
  { id: "bc-experiencia", orgId: "org-bc", nombre: "Experiencia Black Crown", descripcion: "Corte, barba y asesoría de estilo.", minutos: 75, buffer: 10, precio: 350, activo: true, empleados: ["bc-marco"] },
  // El Ancla — the "service" is how long a table is held
  { id: "ma-salon", orgId: "org-ma", nombre: "Mesa en salón", descripcion: "Con aire acondicionado. La mesa se aparta 1 h 45 min.", minutos: 105, buffer: 15, precio: 0, activo: true, zona: "Salón" },
  { id: "ma-terraza", orgId: "org-ma", nombre: "Mesa en terraza", descripcion: "Al aire libre, bajo la palapa. La mesa se aparta 1 h 45 min.", minutos: 105, buffer: 15, precio: 0, activo: true, zona: "Terraza" },
  // Dental Ríos
  { id: "dr-valoracion", orgId: "org-dr", nombre: "Valoración", descripcion: "Revisión, diagnóstico y plan de tratamiento.", minutos: 30, buffer: 10, precio: 300, activo: true },
  { id: "dr-limpieza", orgId: "org-dr", nombre: "Limpieza dental", descripcion: "Profilaxis con ultrasonido y pulido.", minutos: 45, buffer: 10, precio: 650, activo: true },
  { id: "dr-resina", orgId: "org-dr", nombre: "Resina", descripcion: "Restauración del color del diente, por pieza.", minutos: 60, buffer: 10, precio: 900, activo: true, empleados: ["dr-laura"] },
  { id: "dr-extraccion", orgId: "org-dr", nombre: "Extracción simple", descripcion: "Incluye anestesia local y receta.", minutos: 45, buffer: 15, precio: 1100, activo: true, empleados: ["dr-laura"] },
  { id: "dr-blanqueamiento", orgId: "org-dr", nombre: "Blanqueamiento", descripcion: "En consultorio, una sesión.", minutos: 90, buffer: 15, precio: 2800, activo: true, empleados: ["dr-laura"] },
  { id: "dr-ortodoncia", orgId: "org-dr", nombre: "Ajuste de ortodoncia", descripcion: "Revisión y cambio de ligas o arcos.", minutos: 30, buffer: 5, precio: 500, activo: true, empleados: ["dr-emilio"] },
];

export const SEED_EMPLEADOS: Empleado[] = [
  {
    id: "bc-marco", orgId: "org-bc", nombre: "Marco Ibarra", puesto: "Fundador · fades y diseño", foto: `${BC_IMG}/corte-07.webp`, activo: true,
    horario: DEMO_ORGS[0].horario, descansos: dias([2, 3, 4, 5, 6], H(14), H(14, 45)),
  },
  {
    id: "bc-andres", orgId: "org-bc", nombre: "Andrés Tovar", puesto: "Cortes clásicos y tijera", foto: `${BC_IMG}/corte-02.webp`, activo: true,
    horario: [...dias([2, 3, 4, 5], H(10), H(20)), { dia: 6, inicio: H(9), fin: H(20) }], descansos: dias([2, 3, 4, 5, 6], H(15), H(15, 45)),
  },
  {
    id: "bc-kevin", orgId: "org-bc", nombre: "Kevin Solís", puesto: "Barba y navaja", foto: `${BC_IMG}/corte-01.webp`, activo: true,
    horario: [...dias([3, 4, 5], H(12), H(20)), { dia: 6, inicio: H(9), fin: H(20) }, { dia: 0, inicio: H(10), fin: H(15) }], descansos: dias([3, 4, 5, 6], H(16), H(16, 45)),
  },
  {
    id: "dr-laura", orgId: "org-dr", nombre: "Dra. Laura Ríos", puesto: "Odontología general", activo: true,
    horario: [...dias([1, 2, 3, 4, 5], H(9), H(19)), { dia: 6, inicio: H(9), fin: H(14) }], descansos: dias([1, 2, 3, 4, 5], H(14), H(15)),
  },
  {
    id: "dr-emilio", orgId: "org-dr", nombre: "Dr. Emilio Ortiz", puesto: "Ortodoncia", activo: true,
    horario: [...dias([2, 3, 4, 5], H(11), H(19)), { dia: 6, inicio: H(9), fin: H(14) }], descansos: dias([2, 3, 4, 5], H(15), H(16)),
  },
];

const mesa = (id: string, zona: string, capacidad: number): Mesa => ({ id: `ma-${id}`, orgId: "org-ma", nombre: id.toUpperCase(), zona, capacidad, activa: true });
export const SEED_MESAS: Mesa[] = [
  mesa("s1", "Salón", 2), mesa("s2", "Salón", 2), mesa("s3", "Salón", 4), mesa("s4", "Salón", 4), mesa("s5", "Salón", 4), mesa("s6", "Salón", 6), mesa("s7", "Salón", 8),
  mesa("t1", "Terraza", 2), mesa("t2", "Terraza", 4), mesa("t3", "Terraza", 4), mesa("t4", "Terraza", 6), mesa("t5", "Terraza", 8),
];

/* ---------------------------------------------------------------- people */

export const DEMO_USERS: (Usuario & { descripcion: string })[] = [
  { id: "u-marco", nombre: "Marco Ibarra", email: "marco@blackcrown.demo", descripcion: "Dueño de Black Crown y también barbero" },
  { id: "u-paola", nombre: "Paola Mendoza", email: "paola@ghostbooking.demo", descripcion: "Recepción en Black Crown y gerente en El Ancla" },
  { id: "u-kevin", nombre: "Kevin Solís", email: "kevin@blackcrown.demo", descripcion: "Barbero: solo ve sus propias citas" },
  { id: "u-ricardo", nombre: "Ricardo Peña", email: "ricardo@elancla.demo", descripcion: "Dueño de Mariscos El Ancla" },
  { id: "u-laura", nombre: "Laura Ríos", email: "laura@dentalrios.demo", descripcion: "Dueña del consultorio y especialista" },
  { id: "u-jorge", nombre: "Jorge Luna", email: "jorge@dentalrios.demo", descripcion: "Contador: solo consulta" },
];
export const DEMO_MEMBERS: Miembro[] = [
  { userId: "u-marco", orgId: "org-bc", role: "owner", empleadoId: "bc-marco" },
  { userId: "u-paola", orgId: "org-bc", role: "receptionist" },
  { userId: "u-paola", orgId: "org-ma", role: "manager" },
  { userId: "u-kevin", orgId: "org-bc", role: "employee", empleadoId: "bc-kevin" },
  { userId: "u-ricardo", orgId: "org-ma", role: "owner" },
  { userId: "u-laura", orgId: "org-dr", role: "owner", empleadoId: "dr-laura" },
  { userId: "u-jorge", orgId: "org-dr", role: "viewer" },
];

/* ---------------------------------------------------------------- deterministic randomness */

function hash(s: string) {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619);
  return h >>> 0;
}
function rng(seed: string) {
  let a = hash(seed);
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const NOMBRES = ["José", "Luis", "Juan", "Carlos", "Miguel", "Jorge", "Alejandro", "Fernando", "Ricardo", "Eduardo", "Diego", "Raúl", "Óscar", "Iván", "Sergio", "Héctor", "Arturo", "Emiliano", "Santiago", "Mateo", "Daniel", "Pablo", "Rodrigo", "Gustavo"];
const NOMBRES_F = ["María", "Guadalupe", "Fernanda", "Valeria", "Ximena", "Sofía", "Daniela", "Andrea", "Mariana", "Gabriela", "Alejandra", "Paulina", "Karla", "Lucía", "Regina", "Camila", "Natalia", "Brenda", "Itzel", "Montserrat"];
const APELLIDOS = ["Hernández", "García", "Martínez", "López", "González", "Pérez", "Rodríguez", "Sánchez", "Ramírez", "Cruz", "Flores", "Gómez", "Díaz", "Reyes", "Morales", "Ortiz", "Castillo", "Jiménez", "Ruiz", "Aguilar", "Medina", "Vargas", "Carrillo", "Robles", "Navarro", "Partida", "Bañuelos", "Sandoval"];

const POOL: Record<string, { n: number; mujeres: number }> = {
  "org-bc": { n: 150, mujeres: 0.08 },
  "org-ma": { n: 170, mujeres: 0.5 },
  "org-dr": { n: 110, mujeres: 0.55 },
};

const clientesCache = new Map<string, Cliente[]>();
export function seedClientes(orgId: string): Cliente[] {
  const hit = clientesCache.get(orgId);
  if (hit) return hit;
  const cfg = POOL[orgId];
  if (!cfg) return [];
  const r = rng(`clientes-${orgId}`);
  const pick = <T,>(xs: readonly T[]) => xs[Math.floor(r() * xs.length)];
  const out: Cliente[] = [];
  const creado = Date.UTC(2025, 5, 1);
  for (let i = 0; i < cfg.n; i++) {
    const nombre = `${pick(r() < cfg.mujeres ? NOMBRES_F : NOMBRES)} ${pick(APELLIDOS)} ${pick(APELLIDOS)}`;
    const tel = `+52311${String(1000000 + Math.floor(r() * 8999999))}`;
    const email = r() < 0.45 ? `${nombre.split(" ")[0].normalize("NFD").replace(/[^a-zA-Z]/g, "").toLowerCase()}${Math.floor(r() * 90 + 10)}@correo.demo` : undefined;
    out.push({ id: `${orgId}-c${i + 1}`, orgId, nombre, telefono: tel, email, creado: creado + Math.floor(r() * 300) * 86_400_000 });
  }
  // two deliberate duplicates per business: same person, another phone (the kind of thing recepción captures twice)
  for (const [k, i] of [[1, 3], [2, 11]] as const) {
    const a = out[i];
    out.push({ id: `${orgId}-dup${k}`, orgId, nombre: a.nombre.split(" ").slice(0, 2).join(" "), telefono: `+52311${String(2000000 + i * 7919)}`, email: a.email, notas: "Registrado por teléfono", creado: a.creado + 40 * 86_400_000 });
  }
  if (orgId === "org-bc") out[0].notas = "Prefiere a Marco. Fade bajo, no tocar la parte de arriba.";
  if (orgId === "org-dr") out[0].notas = "Alergia a la penicilina.";
  clientesCache.set(orgId, out);
  return out;
}

export function seedBloqueos(orgId: string, hoy: string): Bloqueo[] {
  const dia = (n: number, h: number, hf: number, tz = TZ) => ({ desde: instante(sumarDias(hoy, n), H(h), tz), hasta: instante(sumarDias(hoy, n), H(hf), tz) });
  if (orgId === "org-bc") return [{ id: "bc-b1", orgId, empleadoId: "bc-andres", ...dia(proximo(hoy, 4), 10, 20), motivo: "Curso de colorimetría" }];
  if (orgId === "org-dr") return [{ id: "dr-b1", orgId, empleadoId: "dr-emilio", ...dia(proximo(hoy, 5), 11, 15), motivo: "Congreso de ortodoncia" }];
  return [];
}
/** Days from `hoy` to the next given weekday, at least 2 days out. */
function proximo(hoy: string, weekday: number) {
  for (let n = 2; n < 9; n++) if (new Date(`${sumarDias(hoy, n)}T12:00:00Z`).getUTCDay() === weekday) return n;
  return 2;
}

/* ---------------------------------------------------------------- reservations */

const DESDE = -60; // history window, days
const HASTA = 21;

function ocupacion(org: Org, dia: string, offset: number) {
  const wd = new Date(`${dia}T12:00:00Z`).getUTCDay();
  const base = org.modo === "capacity" ? (wd === 0 || wd === 6 ? 0.55 : wd === 5 ? 0.45 : 0.28) : wd === 6 ? 0.78 : wd === 5 ? 0.66 : 0.55;
  if (offset <= 0) return base;
  // the future fills up as it gets closer
  return base * (offset === 1 ? 0.85 : offset <= 3 ? 0.62 : offset <= 7 ? 0.4 : 0.18);
}

function estadoDe(r: () => number, desde: number, hasta: number, ahora: number, manual: boolean): Estado {
  const x = r();
  if (hasta <= ahora) return x < 0.07 ? "cancelled" : x < 0.12 ? "no_show" : "completed";
  if (desde <= ahora) return x < 0.6 ? "in_service" : "checked_in";
  if (desde - ahora < 25 * 60_000) return x < 0.5 ? "checked_in" : "confirmed";
  if (x < 0.06) return "cancelled";
  if (manual && x < 0.32) return "pending"; // auto-confirm businesses never have open requests
  return "confirmed";
}

const ORIGEN = (x: number) => (x < 0.62 ? "web" : x < 0.82 ? "phone" : x < 0.93 ? "panel" : "walk_in") as Reserva["origen"];

/** Seeded bookings for one org, from 60 days ago to 3 weeks ahead. */
export function seedReservas(org: Org, hoy: string, ahora: number, servicios: Servicio[], empleados: Empleado[], mesas: Mesa[], bloqueos: Bloqueo[]): Reserva[] {
  if (!org.seed) return [];
  const clientes = seedClientes(org.id).filter((c) => !c.id.includes("dup"));
  const out: Reserva[] = [];
  const paso = org.reglas.paso * 60_000;
  const activos = servicios.filter((s) => s.activo);
  const manual = org.reglas.confirmacion === "manual";

  for (let off = DESDE; off <= HASTA; off++) {
    const dia = sumarDias(hoy, off);
    const r = rng(`${org.id}-${dia}`);
    const p = ocupacion(org, dia, off);
    const abierto = semanalAInstantes(org.horario, dia, org.tz);
    if (!abierto.length) continue;
    let n = 0;
    const regulares = Math.max(8, Math.floor(clientes.length * 0.3));
    const cliente = () => clientes[r() < 0.55 ? Math.floor(r() * regulares) : Math.floor(r() * clientes.length)];

    const recursos: { id: string; libre: Intervalo[]; servicios: Servicio[]; capacidad?: number }[] =
      org.modo === "staff"
        ? empleados.filter((e) => e.activo).map((e) => {
            let v = intersectar(abierto, semanalAInstantes(e.horario, dia, org.tz));
            v = restar(v, semanalAInstantes(e.descansos, dia, org.tz));
            v = restar(v, bloqueos.filter((b) => !b.empleadoId || b.empleadoId === e.id));
            return { id: e.id, libre: v, servicios: activos.filter((s) => !s.empleados?.length || s.empleados.includes(e.id)) };
          })
        : mesas.filter((m) => m.activa).map((m) => ({ id: m.id, libre: restar(abierto, bloqueos), servicios: activos.filter((s) => s.zona === m.zona), capacidad: m.capacidad }));

    for (const rec of recursos) {
      for (const w of rec.libre) {
        let t = Math.ceil(w.desde / paso) * paso;
        while (t + 15 * 60_000 <= w.hasta) {
          if (r() >= p) { t += paso * (1 + Math.floor(r() * 2)); continue; }
          const caben = rec.servicios.filter((s) => t + s.minutos * 60_000 <= w.hasta);
          if (!caben.length) break;
          // popular services more often: the list order is roughly by demand
          const s = caben[Math.min(caben.length - 1, Math.floor(r() * r() * caben.length * 1.4))];
          const desde = t;
          const hasta = desde + s.minutos * 60_000;
          const bloqueaHasta = hasta + s.buffer * 60_000;
          const estado = estadoDe(r, desde, hasta, ahora, manual);
          const c = cliente();
          const creado = desde - Math.floor(1 + r() * 9) * 86_400_000 + Math.floor(r() * 36_000_000);
          const personas = rec.capacidad ? Math.max(1, rec.capacidad - Math.floor(r() * Math.min(3, rec.capacidad))) : 1;
          const origen = ORIGEN(r());
          n++;
          const hist: Reserva["historial"] = [{ estado: manual && origen === "web" ? "pending" : "confirmed", en: Math.min(creado, ahora), por: origen === "web" ? "Cliente" : "Recepción" }];
          if (manual && origen === "web" && estado !== "pending") hist.push({ estado: "confirmed", en: Math.min(creado + 3_600_000, ahora), por: "Recepción" });
          if (estado === "cancelled") hist.push({ estado, en: Math.min(desde - 5 * 3_600_000, ahora), por: r() < 0.7 ? "Cliente" : "Recepción", motivo: r() < 0.5 ? "El cliente pidió cancelar" : "Cambio de planes" });
          else if (estado !== "confirmed" && estado !== "pending") {
            if (estado !== "no_show") hist.push({ estado: "checked_in", en: Math.min(desde - 5 * 60_000, ahora), por: "Recepción" });
            if (estado === "in_service" || estado === "completed") hist.push({ estado: "in_service", en: Math.min(desde, ahora), por: "Recepción" });
            if (estado === "completed" || estado === "no_show") hist.push({ estado, en: estado === "completed" ? hasta : desde + 15 * 60_000, por: "Recepción" });
          }
          out.push({
            id: `${org.id}-${dia}-${n}`,
            orgId: org.id,
            folio: `GB-${dia.slice(2, 4)}${dia.slice(5, 7)}-${String(Number(dia.slice(8)) * 100 + n).padStart(4, "0")}`,
            servicioId: s.id,
            ...(org.modo === "staff" ? { empleadoId: rec.id } : { mesaId: rec.id }),
            clienteId: c.id,
            personas,
            desde, hasta, bloqueaHasta,
            estado,
            origen: estado === "checked_in" && origen === "walk_in" ? "walk_in" : origen === "walk_in" && desde > ahora ? "phone" : origen,
            creado: Math.min(creado, ahora),
            historial: hist,
          });
          t = Math.ceil(bloqueaHasta / paso) * paso;
        }
      }
    }
  }
  return out.sort((a, b) => a.desde - b.desde);
}

export const hoyEn = (tz: string, ahora = Date.now()) => diaLocal(ahora, tz);
