// Mariscos El Ancla — fictional client for the portfolio (RG-008). Prices in MXN,
// IVA included (in Mexico the price on the menu is the price the guest pays).

export const BASE = "/portafolio/mariscos-el-ancla";
const IMG = "/portafolio/mariscos-el-ancla";

export const NEGOCIO = {
  nombre: "Mariscos El Ancla",
  corto: "El Ancla",
  eslogan: "Del mar a tu mesa.",
  fundado: 2009,
  telefono: "311 000 0000", // demo number, not a real line
  telefonoTel: "+523110000000",
  whatsapp: "521234", // demo number, not a real line
  direccion: "Av. Insurgentes 1480, Col. Lindavista",
  ciudad: "Tepic, Nayarit",
  cp: "63110",
  mapa: "Av. Insurgentes, Lindavista, Tepic, Nayarit",
  instagram: "mariscos.elancla.demo",
  capacidad: 96,
};

export const waLink = (texto: string) => `https://wa.me/${NEGOCIO.whatsapp}?text=${encodeURIComponent(texto)}`;
export const mapsLink = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(NEGOCIO.mapa)}`;
export const precio = (n: number) => `$${n.toLocaleString("es-MX")}`;

/* ---------- hours ---------- */

/** Day 0 = Sunday. Minutes from midnight; null = closed. Seafood closes early: the catch is sold out by the evening. */
export const HORARIO: ({ abre: number; cierra: number } | null)[] = [
  { abre: 10 * 60, cierra: 19 * 60 }, // domingo
  null, // lunes
  { abre: 11 * 60, cierra: 18 * 60 },
  { abre: 11 * 60, cierra: 18 * 60 },
  { abre: 11 * 60, cierra: 18 * 60 },
  { abre: 10 * 60, cierra: 19 * 60 }, // viernes
  { abre: 10 * 60, cierra: 19 * 60 }, // sábado
];

export const HORARIO_TEXTO = [
  { dias: "Lunes", horas: "Cerrado" },
  { dias: "Martes a jueves", horas: "11:00 – 18:00" },
  { dias: "Viernes a domingo", horas: "10:00 – 19:00" },
];

/* ---------- photos ---------- */

export interface Foto { src: string; alt: string; autor: string; unsplash: string }
const f = (name: string, alt: string, autor: string, unsplash: string): Foto => ({ src: `${IMG}/${name}.webp`, alt, autor, unsplash });

export const FOTOS = {
  hero: f("hero", "Pescado entero dorado a la parrilla sobre hoja de plátano", "Michael Lock", "hVnClpnYUUk"),
  zarandeado: f("zarandeado", "Pescado zarandeado con adobo rojo y rodajas de limón", "Abhijit Biswas", "6fmwFzYbLqk"),
  cevichePescado: f("ceviche-pescado", "Ceviche de pescado con cebolla morada en plato blanco", "Jose Ruales", "XVWtfPzjNpI"),
  cevicheMixto: f("ceviche-mixto", "Ceviche mixto con camarón, pulpo y calamar", "Diego Arenas de Rodrigo", "vacVOka4ivc"),
  torre: f("torre-atun", "Torre de atún con mango, pepino y limón", "Shelley M", "DBQYSAf0sak"),
  tostada: f("tostada-atun", "Tostada de atún con aguacate y limón", "Alfonso Betancourt", "RaAxUNBDPKk"),
  coctel: f("coctel-camaron", "Cóctel de camarón en copa con salsa roja", "Menú Acapulco", "Kjwyy77WPtQ"),
  camaronesAjo: f("camarones-ajo", "Camarones al mojo de ajo con chile y perejil", "gabbiistudios", "aUq2oUJPrf8"),
  camaronesParrilla: f("camarones-parrilla", "Camarones a la parrilla en plato blanco", "David Trinks", "EgKlmKUJ3Hs"),
  camaronesSarten: f("camarones-sarten", "Camarones con jitomate y hierbas en sartén", "joe boshra", "uUrpTG9BHSs"),
  brochetas: f("brochetas", "Brochetas de camarón con pimiento y cebolla", "Christian Dala", "CyPxAX-tlA4"),
  caldo: f("caldo", "Caldo de mariscos con camarón", "henry perks", "8ni7LN6vaQ8"),
  tacos: f("tacos-gobernador", "Tacos de camarón con cilantro y salsa", "Federico Ramirez", "Zggo6DP_P88"),
  ostiones: f("ostiones", "Ostiones frescos sobre hielo con limón", "Anima Visual", "XaLh3Nakkz4"),
  mariscada: f("mariscada", "Mesa con charolas de mariscos variados", "Yuval Zukerman", "ED-E7Uq-rAo"),
  michelada: f("michelada", "Michelada con camarón y escarchado de chile", "Alimentos Fotogénicos", "UF7Pj7lBV4U"),
  palapaPlaya: f("palapa-playa", "Palapa frente al mar con mesas de madera", "Max Harris Brassil", "KDvbczjZ12Y"),
  palapaCerro: f("palapa-cerro", "Palapa en la playa con cerros al fondo", "Edgardo López Rodelo", "EgI_W0iSuzM"),
  palapaTecho: f("palapa-techo", "Techo de palma tejida visto desde adentro", "stephan de MARANTHI", "xiE0Du3InZA"),
  panga: f("panga", "Panga de pescadores en la orilla al amanecer", "Cristian Vieriu", "pIWiTKR0jQo"),
  sombrillas: f("sombrillas", "Sombrillas de palma y sillas frente al mar", "Meg von Haartman", "CJREMrguE5o"),
  charola: f("mariscos-charola", "Charola de mariscos con camarón, almejas y mejillones", "Vitalii Kyktov", "2xd9c6jQhGs"),
  camaronesPlato: f("camarones-plato", "Camarones a la parrilla con limón y verduras en plato blanco", "Jesi Jnr", "GmFrIt05b6c"),
  molcajete: f("molcajete", "Molcajete con salsa roja, limones y tostadas en mantel de colores", "Alvaro Montoro", "W9xP0iFerEU"),
  terrazaNoche: f("terraza-noche", "Terraza del restaurante de noche con focos colgantes", "Nikita Kulikov", "nFRRqDEkzMs"),
  terrazaLuces: f("terraza-luces", "Mesas al aire libre iluminadas por la noche", "Nikita Kulikov", "bQo3HO8HdgY"),
  bebidaAzul: f("bebida-azul", "Bebida azul con hielo y rodaja de limón", "Julie Sd", "PMarCYfr960"),
  coctelCopa: f("coctel-copa", "Cóctel de camarón servido en copa de metal", "Meg von Haartman", "OzVhmIFwjCo"),
  pulpo: f("pulpo", "Pulpo a la parrilla con hierbas frescas", "Tomi Saputra", "FrWT5qiCkWE"),
};

export const GALERIA: Foto[] = [
  FOTOS.charola, FOTOS.bebidaAzul, FOTOS.terrazaNoche, FOTOS.zarandeado, FOTOS.palapaTecho,
  FOTOS.cevicheMixto, FOTOS.molcajete, FOTOS.ostiones, FOTOS.panga, FOTOS.coctel,
  FOTOS.mariscada, FOTOS.michelada, FOTOS.terrazaLuces, FOTOS.camaronesSarten, FOTOS.palapaCerro,
  FOTOS.tostada, FOTOS.brochetas, FOTOS.pulpo,
];

/** Hero slides on the home page. */
export const HERO: Foto[] = [FOTOS.charola, FOTOS.zarandeado, FOTOS.molcajete, FOTOS.camaronesPlato];

/* ---------- menu ---------- */

export interface Categoria { id: string; nombre: string; nota: string }

export const CATEGORIAS: Categoria[] = [
  { id: "entradas", nombre: "Entradas", nota: "Ceviches, aguachiles y ostiones. Curtidos al momento con limón." },
  { id: "cocteles", nombre: "Cócteles", nota: "En copa grande, con su caldito y galletas saladas." },
  { id: "fuertes", nombre: "Platos fuertes", nota: "Al mojo, a la diabla y en caldo. Con arroz y ensalada." },
  { id: "tostadas", nombre: "Tostadas", nota: "Tortilla de maíz dorada en casa." },
  { id: "especialidades", nombre: "Especialidades", nota: "Las recetas de la casa, para compartir." },
  { id: "bebidas", nombre: "Bebidas", nota: "Aguas frescas del día y cerveza bien fría." },
];

export interface Platillo {
  id: string;
  categoria: string;
  nombre: string;
  desc: string;
  precio: number;
  foto: string | null; // key of FOTOS, or a data URL uploaded from the admin
  disponible: boolean;
  especialidad?: boolean;
  porcion?: string;
}

// The ten dishes from the brief keep its prices; the rest (and every drink) are
// added so the menu is complete and the order example in the brief can add up.
export const MENU_BASE: Platillo[] = [
  { id: "ceviche-camaron", categoria: "entradas", nombre: "Ceviche de camarón", precio: 145, foto: "cevichePescado", disponible: true, porcion: "350 g",
    desc: "Camarón curtido en limón con pepino, cebolla morada, jitomate y cilantro. Con tostadas." },
  { id: "aguachile", categoria: "entradas", nombre: "Aguachile verde", precio: 175, foto: null, disponible: true, porcion: "12 camarones",
    desc: "Camarón crudo en salsa de chile serrano y limón, con pepino y cebolla morada. Pica de verdad." },
  { id: "coctel-camaron", categoria: "cocteles", nombre: "Cóctel de camarón", precio: 155, foto: "coctel", disponible: true, especialidad: true, porcion: "Copa grande",
    desc: "Camarón cocido en su caldo con salsa de la casa, aguacate y cebolla. Con galletas saladas." },
  { id: "campechana", categoria: "cocteles", nombre: "Campechana", precio: 185, foto: "coctelCopa", disponible: true, porcion: "Copa grande",
    desc: "Camarón, pulpo y callo en salsa de la casa con aguacate, cebolla y cilantro." },
  { id: "vuelve-a-la-vida", categoria: "cocteles", nombre: "Vuelve a la vida", precio: 195, foto: null, disponible: true, porcion: "Copa grande",
    desc: "Camarón, pulpo, ostión y callo en salsa roja. El remedio del domingo." },
  { id: "torre-mariscos", categoria: "especialidades", nombre: "Torre de mariscos", precio: 280, foto: "torre", disponible: true, especialidad: true, porcion: "Para 2",
    desc: "Capas de camarón, pulpo, atún y callo con pepino, mango y aguacate, bañada en salsa negra." },
  { id: "ceviche-mixto", categoria: "entradas", nombre: "Ceviche mixto", precio: 195, foto: "cevicheMixto", disponible: true, porcion: "400 g",
    desc: "Pescado, camarón y pulpo curtidos en limón con chile, cebolla y cilantro." },
  { id: "ostiones", categoria: "entradas", nombre: "Ostiones en su concha", precio: 240, foto: "ostiones", disponible: false, porcion: "Docena",
    desc: "Abiertos al momento sobre hielo, con limón, salsa y galletas. Según llegue la pesca." },
  { id: "tostada-atun", categoria: "tostadas", nombre: "Tostada de atún", precio: 95, foto: "tostada", disponible: true,
    desc: "Atún fresco en cubos con aguacate, salsa de soya con chile y cebollín." },
  { id: "tostada-ceviche", categoria: "tostadas", nombre: "Tostada de ceviche", precio: 65, foto: null, disponible: true,
    desc: "Ceviche de pescado sobre tostada con aguacate y salsa." },
  { id: "tacos-gobernador", categoria: "tostadas", nombre: "Tacos gobernador", precio: 135, foto: "tacos", disponible: true, porcion: "Orden de 3",
    desc: "Camarón guisado con chile poblano y queso gratinado en tortilla dorada." },
  { id: "zarandeado", categoria: "especialidades", nombre: "Pescado zarandeado", precio: 320, foto: "zarandeado", disponible: true, especialidad: true, porcion: "1 kg aprox., para 2 o 3",
    desc: "El de Nayarit: pescado entero abierto, untado de adobo y asado a la leña en la zaranda. Con tortillas, cebolla y pepino." },
  { id: "mariscada", categoria: "especialidades", nombre: "Mariscada El Ancla", precio: 520, foto: "charola", disponible: true, especialidad: true, porcion: "Para 3 o 4",
    desc: "Charola con camarón a la parrilla, almejas, mejillones, pulpo y filete al mojo. Con arroz y tortillas." },
  { id: "pulpo-parrilla", categoria: "especialidades", nombre: "Pulpo a la parrilla", precio: 295, foto: "pulpo", disponible: true, especialidad: true, porcion: "350 g",
    desc: "Pulpo cocido lento y dorado a la leña, con aceite de ajo, limón y hierbas." },
  { id: "mojo-ajo", categoria: "fuertes", nombre: "Camarones al mojo de ajo", precio: 210, foto: "camaronesAjo", disponible: true, porcion: "14 camarones",
    desc: "Salteados en mantequilla con ajo dorado y chile de árbol. Con arroz y ensalada." },
  { id: "diabla", categoria: "fuertes", nombre: "Camarones a la diabla", precio: 210, foto: "camaronesSarten", disponible: true, porcion: "14 camarones",
    desc: "En salsa de chiles secos, picosa y espesa. Con arroz y ensalada." },
  { id: "filete-empanizado", categoria: "fuertes", nombre: "Filete empanizado", precio: 185, foto: null, disponible: true,
    desc: "Filete de pescado en empanizado crujiente, con arroz, ensalada y papas." },
  { id: "caldo-camaron", categoria: "fuertes", nombre: "Caldo de camarón", precio: 160, foto: "caldo", disponible: true,
    desc: "Caldo rojo de chile guajillo con camarón, zanahoria y papa. Bueno para todo." },
  { id: "agua-limon", categoria: "bebidas", nombre: "Agua de limón", precio: 45, foto: null, disponible: true, porcion: "Vaso de 1 L",
    desc: "Recién hecha, con o sin azúcar." },
  { id: "agua-jamaica", categoria: "bebidas", nombre: "Agua de jamaica", precio: 45, foto: null, disponible: true, porcion: "Vaso de 1 L",
    desc: "De flor de jamaica, no de polvo." },
  { id: "mar-azul", categoria: "bebidas", nombre: "Mar azul", precio: 95, foto: "bebidaAzul", disponible: true,
    desc: "Limonada con curaçao azul y un toque de coco. Pídela con o sin alcohol." },
  { id: "michelada", categoria: "bebidas", nombre: "Michelada", precio: 85, foto: "michelada", disponible: true,
    desc: "Cerveza clara con limón, salsas y escarchado de chile. Pídela con camarón (+$25)." },
  { id: "cerveza", categoria: "bebidas", nombre: "Cerveza nacional", precio: 50, foto: null, disponible: true, porcion: "355 ml",
    desc: "Clara u oscura, bien fría." },
  { id: "refresco", categoria: "bebidas", nombre: "Refresco", precio: 35, foto: null, disponible: true, porcion: "355 ml",
    desc: "De vidrio." },
];

export const fotoDe = (p: Pick<Platillo, "foto">): Foto | null => {
  if (!p.foto) return null;
  if (p.foto.startsWith("data:")) return { src: p.foto, alt: "", autor: "", unsplash: "" };
  return (FOTOS as Record<string, Foto>)[p.foto] ?? null;
};

/* ---------- reservations ---------- */

export const ZONAS = [
  { id: "salon", nombre: "Salón" },
  { id: "terraza", nombre: "Terraza" },
  { id: "indistinto", nombre: "Donde haya lugar" },
];

export const OCASIONES = ["Comida familiar", "Cumpleaños", "Comida de trabajo", "Aniversario", "Otra"];
