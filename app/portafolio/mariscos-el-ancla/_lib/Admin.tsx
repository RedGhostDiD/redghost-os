"use client";

import Link from "next/link";
import { useMemo, useRef, useState } from "react";
import { BASE, CATEGORIAS, FOTOS, ZONAS, fotoDe, precio, type Platillo } from "./data";
import { Lockup } from "./Logo";
import {
  ESTADOS, TOLERANCIA, agregarPlatillo, borrarPlatillo, cambiarEstado, fechaCorta, fechaISO, fotoComoDataURL, guardarPlatillo, hora,
  menuDe, proximosDias, reiniciarDemo, reservasDelDia, restaurarMenu, useEstado, useMontado, type EstadoReserva, type Reserva,
} from "./store";

// Staff panel for scope A: reception (reservations) and menu editing. Plain on
// purpose: the design budget goes to the public site.

type Vista = "recepcion" | "menu";

export default function Admin() {
  const [vista, setVista] = useState<Vista>("recepcion");
  return (
    <div className="ma-adm">
      <header className="ma-adm-top">
        <Link href={BASE}><Lockup size={30} /></Link>
        <nav className="ma-adm-tabs" aria-label="Módulos">
          <button type="button" aria-pressed={vista === "recepcion"} onClick={() => setVista("recepcion")}>Recepción</button>
          <button type="button" aria-pressed={vista === "menu"} onClick={() => setVista("menu")}>Menú</button>
        </nav>
        <Link href={BASE} className="ma-adm-link" target="_blank">Ver sitio ↗</Link>
      </header>
      <p className="ma-adm-demo">
        Demo sin inicio de sesión. Los cambios se guardan en este navegador y el sitio público los muestra al momento (prueba con el sitio abierto en otra pestaña).
        Las reservaciones de ejemplo se generan solas; las tuyas aparecen marcadas.{" "}
        <button type="button" onClick={() => { if (confirm("¿Borrar tus cambios de la demo (menú y reservaciones)?")) reiniciarDemo(); }}>Reiniciar demo</button>
      </p>
      {vista === "recepcion" ? <Recepcion /> : <MenuAdmin />}
    </div>
  );
}

/* ---------------- reception ---------------- */

const ACCIONES: Record<EstadoReserva, { a: EstadoReserva; t: string; main?: boolean }[]> = {
  pendiente: [{ a: "confirmada", t: "Confirmar", main: true }, { a: "rechazada", t: "Rechazar" }],
  confirmada: [{ a: "llego", t: "Llegó", main: true }, { a: "no-llego", t: "No llegó" }],
  rechazada: [{ a: "pendiente", t: "Deshacer" }],
  llego: [{ a: "confirmada", t: "Deshacer" }],
  "no-llego": [{ a: "confirmada", t: "Deshacer" }],
};

function Recepcion() {
  const montado = useMontado();
  const estado = useEstado();
  const dias = useMemo(() => (montado ? proximosDias().slice(0, 10) : []), [montado]);
  const [fecha, setFecha] = useState("");
  const [filtro, setFiltro] = useState<"todas" | EstadoReserva>("todas");
  const dia = fecha || dias[0] || "";
  const lista = useMemo(() => (dia ? reservasDelDia(estado, dia) : []), [estado, dia]);
  const visibles = filtro === "todas" ? lista : lista.filter((r) => r.estado === filtro);

  if (!montado) return <p className="ma-adm-empty">Cargando…</p>;

  const cuenta = (e: EstadoReserva) => lista.filter((r) => r.estado === e).length;
  const personas = lista.filter((r) => r.estado === "confirmada" || r.estado === "llego").reduce((s, r) => s + r.personas, 0);
  const pendientesTodas = dias.reduce((s, d) => s + reservasDelDia(estado, d).filter((r) => r.estado === "pendiente" && !r.demo).length, 0);
  const hoy = fechaISO(new Date());
  const ahora = new Date().getHours() * 60 + new Date().getMinutes();

  return (
    <section className="ma-adm-body">
      <div className="ma-adm-row">
        <h1>Reservaciones</h1>
        {pendientesTodas > 0 && <span className="ma-adm-badge">{pendientesTodas} tuya{pendientesTodas > 1 ? "s" : ""} por confirmar</span>}
      </div>
      <div className="ma-adm-days" role="group" aria-label="Día">
        {dias.map((d) => {
          const pend = reservasDelDia(estado, d).filter((r) => r.estado === "pendiente").length;
          return (
            <button key={d} type="button" aria-pressed={d === dia} onClick={() => setFecha(d)}>
              <span className="ma-cap">{d === hoy ? "Hoy" : fechaCorta(d)}</span>
              {pend > 0 && <i>{pend}</i>}
            </button>
          );
        })}
      </div>

      <div className="ma-adm-kpis">
        <div><b>{lista.length}</b><span>reservaciones</span></div>
        <div><b>{cuenta("pendiente")}</b><span>pendientes</span></div>
        <div><b>{cuenta("confirmada")}</b><span>confirmadas</span></div>
        <div><b>{personas}</b><span>personas esperadas</span></div>
      </div>

      <div className="ma-adm-filter" role="group" aria-label="Filtrar">
        {(["todas", "pendiente", "confirmada", "llego", "no-llego", "rechazada"] as const).map((f) => (
          <button key={f} type="button" aria-pressed={filtro === f} onClick={() => setFiltro(f)}>{f === "todas" ? "Todas" : ESTADOS[f]}</button>
        ))}
      </div>

      {visibles.length === 0 ? (
        <p className="ma-adm-empty">No hay reservaciones {filtro === "todas" ? "para este día" : "con ese estado"}.</p>
      ) : (
        <div className="ma-adm-table-wrap">
          <table className="ma-adm-table">
            <thead>
              <tr><th>Hora</th><th>Folio</th><th>Cliente</th><th>Pers.</th><th>Zona</th><th>Notas</th><th>Estado</th><th aria-label="Acciones" /></tr>
            </thead>
            <tbody>
              {visibles.map((r) => <Fila key={r.id} r={r} tarde={dia === hoy && r.estado === "confirmada" && ahora > r.hora + TOLERANCIA} />)}
            </tbody>
          </table>
        </div>
      )}
      <p className="ma-adm-note">
        Regla: una mesa confirmada se guarda {TOLERANCIA} minutos después de la hora. Pasado ese tiempo se marca en coral para registrar «No llegó» y liberar el lugar.
      </p>
    </section>
  );
}

function Fila({ r, tarde }: { r: Reserva; tarde: boolean }) {
  return (
    <tr className={tarde ? "is-late" : undefined}>
      <td className="ma-adm-num">{hora(r.hora)}</td>
      <td className="ma-adm-num">{r.folio}{!r.demo && <span className="ma-adm-mine">tuya</span>}</td>
      <td>{r.nombre}<small>{r.telefono}</small></td>
      <td className="ma-adm-num">{r.personas}</td>
      <td>{ZONAS.find((z) => z.id === r.zona)?.nombre}</td>
      <td className="ma-adm-notes">{[r.ocasion, r.notas].filter(Boolean).join(" · ") || "—"}</td>
      <td>
        <span className={`ma-status ma-status-${r.estado}`}>{ESTADOS[r.estado]}</span>
        {tarde && <small className="ma-adm-late">+{TOLERANCIA} min</small>}
      </td>
      <td className="ma-adm-actions">
        {ACCIONES[r.estado].map((x) => (
          <button key={x.a} type="button" className={x.main ? "is-main" : undefined} onClick={() => cambiarEstado(r, x.a)}>{x.t}</button>
        ))}
      </td>
    </tr>
  );
}

/* ---------------- menu ---------------- */

const LIBRERIA = Object.entries(FOTOS).filter(([k]) => !k.startsWith("palapa") && !["panga", "sombrillas", "hero", "mariscada"].includes(k));

function MenuAdmin() {
  const montado = useMontado();
  const estado = useEstado();
  const menu = useMemo(() => menuDe(estado), [estado]);
  const [abierto, setAbierto] = useState<string | null>(null);

  if (!montado) return <p className="ma-adm-empty">Cargando…</p>;

  return (
    <section className="ma-adm-body">
      <div className="ma-adm-row">
        <h1>Menú</h1>
        <span className="ma-adm-soft">{menu.filter((p) => !p.disponible).length} agotados hoy · {menu.length} platillos</span>
        <button type="button" className="ma-adm-ghost" onClick={() => { if (confirm("¿Regresar el menú a como venía de fábrica?")) restaurarMenu(); }}>Restaurar menú</button>
      </div>
      <p className="ma-adm-note" style={{ marginTop: 0 }}>Precios con IVA incluido: es lo que paga el cliente. El interruptor marca un platillo como agotado sin borrarlo.</p>
      {CATEGORIAS.map((c) => (
        <div key={c.id} className="ma-adm-cat">
          <div className="ma-adm-row">
            <h2>{c.nombre}</h2>
            <button type="button" className="ma-adm-ghost" onClick={() => setAbierto(agregarPlatillo(c.id))}>+ Agregar platillo</button>
          </div>
          <ul className="ma-adm-dishes">
            {menu.filter((p) => p.categoria === c.id).map((p) => (
              <Plato key={p.id} p={p} abierto={abierto === p.id} alternar={() => setAbierto(abierto === p.id ? null : p.id)} />
            ))}
          </ul>
        </div>
      ))}
    </section>
  );
}

function Plato({ p, abierto, alternar }: { p: Platillo; abierto: boolean; alternar: () => void }) {
  const foto = fotoDe(p);
  const [aviso, setAviso] = useState("");
  const archivo = useRef<HTMLInputElement>(null);
  const guardar = (c: Partial<Platillo>) => setAviso(guardarPlatillo(p.id, c) ?? "");

  const subir = async (f: File | undefined) => {
    if (!f) return;
    if (!f.type.startsWith("image/")) return setAviso("Sube una imagen (JPG, PNG o WebP).");
    try {
      guardar({ foto: await fotoComoDataURL(f) });
    } catch {
      setAviso("No se pudo leer la imagen.");
    }
  };

  return (
    <li className={`ma-adm-dish ${p.disponible ? "" : "is-off"}`}>
      <div className="ma-adm-dish-row">
        <span className="ma-adm-thumb">
          {/* eslint-disable-next-line @next/next/no-img-element -- may be a data URL */}
          {foto ? <img src={foto.src} alt="" /> : null}
        </span>
        <button type="button" className="ma-adm-dish-name" onClick={alternar} aria-expanded={abierto}>
          {p.nombre}{p.especialidad && <small>De la casa</small>}
        </button>
        <label className="ma-adm-price">
          <span>$</span>
          <input type="number" min={0} step={5} value={p.precio} aria-label={`Precio de ${p.nombre}`}
            onChange={(e) => { const n = Math.round(Number(e.target.value)); if (Number.isFinite(n) && n >= 0) guardar({ precio: n }); }} />
        </label>
        <label className="ma-adm-switch">
          <input type="checkbox" checked={p.disponible} onChange={(e) => guardar({ disponible: e.target.checked })} />
          <span>{p.disponible ? "Disponible" : "Agotado"}</span>
        </label>
      </div>

      {abierto && (
        <div className="ma-adm-edit">
          <label>Nombre<input value={p.nombre} maxLength={60} onChange={(e) => guardar({ nombre: e.target.value })} /></label>
          <label>Categoría
            <select value={p.categoria} onChange={(e) => guardar({ categoria: e.target.value })}>
              {CATEGORIAS.map((c) => <option key={c.id} value={c.id}>{c.nombre}</option>)}
            </select>
          </label>
          <label className="is-wide">Descripción<textarea value={p.desc} maxLength={220} rows={2} onChange={(e) => guardar({ desc: e.target.value })} /></label>
          <label>Porción<input value={p.porcion ?? ""} maxLength={40} placeholder="Ej. Orden de 3" onChange={(e) => guardar({ porcion: e.target.value })} /></label>
          <label className="ma-adm-check"><input type="checkbox" checked={!!p.especialidad} onChange={(e) => guardar({ especialidad: e.target.checked })} /> Mostrar en especialidades</label>
          <div className="is-wide">
            <span className="ma-adm-lbl">Foto</span>
            <div className="ma-adm-photos">
              <button type="button" aria-pressed={!p.foto} onClick={() => guardar({ foto: null })} className="is-none">Sin foto</button>
              {LIBRERIA.map(([k, f]) => (
                <button key={k} type="button" aria-pressed={p.foto === k} onClick={() => guardar({ foto: k })} title={f.alt}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={f.src} alt={f.alt} loading="lazy" />
                </button>
              ))}
              {p.foto?.startsWith("data:") && (
                <button type="button" aria-pressed>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={p.foto} alt="Foto subida" />
                </button>
              )}
              <button type="button" className="is-none" onClick={() => archivo.current?.click()}>Subir foto…</button>
              <input ref={archivo} type="file" accept="image/*" hidden onChange={(e) => { subir(e.target.files?.[0]); e.target.value = ""; }} />
            </div>
          </div>
          <div className="is-wide ma-adm-edit-foot">
            <span className="ma-adm-soft">Se guarda solo. Vista en el sitio: {precio(p.precio)}{p.disponible ? "" : " · agotado"}</span>
            <button type="button" className="ma-adm-danger" onClick={() => { if (confirm(`¿Quitar «${p.nombre}» del menú?`)) borrarPlatillo(p.id); }}>Quitar del menú</button>
          </div>
        </div>
      )}
      {aviso && <p className="ma-adm-warn" role="alert">{aviso}</p>}
    </li>
  );
}
