"use client";

import { useMemo, useRef, useState } from "react";
import { CANALES, ESTADOS, IVA, pesos2 } from "./data";
import { download, PLANTILLA_CSV } from "./csv";
import { horaLocal } from "./dates";
import { IcPlus, IcUpload, IcX } from "./icons";
import { saleNet } from "./metrics";
import { createSale, importCsv, type ImportResult } from "./store";
import type { Sale, SaleStatus } from "./types";
import { useApp } from "./Shell";
import { Drawer, Field, useAction } from "./ui";

const pl = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;

export const StatusBadge = ({ s }: { s: SaleStatus }) => <span className={`gm-badge ${s}`}>{ESTADOS[s]}</span>;
export const saleTitle = (s: Sale) => (s.items.length > 1 ? `${s.items[0].name} +${s.items.length - 1}` : s.items[0]?.name ?? "—");

export function NewSaleDrawer({ onClose }: { onClose: () => void }) {
  const { data, org } = useApp();
  const run = useAction();
  const active = data.products.filter((p) => p.active);
  const now = horaLocal(new Date().toISOString(), org.tz);
  const [f, setF] = useState({ day: data.today, time: now, channel: "tienda", status: "pagada", discountPct: "0" });
  const [items, setItems] = useState([{ productId: active[0]?.id ?? "", qty: "1" }]);
  const [err, setErr] = useState<Record<string, string>>({});

  const subtotal = items.reduce((a, it) => a + (active.find((p) => p.id === it.productId)?.price ?? 0) * (Number(it.qty) || 0), 0);
  const discount = Math.round((subtotal * (Number(f.discountPct) || 0)) / 100);
  const net = subtotal - discount;

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const r = run(() => createSale({ ...f, items }), "Venta registrada. Los indicadores ya la incluyen.");
    if (r.ok) onClose(); else setErr(r.fields ?? {});
  };

  if (!active.length) {
    return (
      <Drawer title="Registrar venta" onClose={onClose}>
        <p className="gm-dim">Primero agrega al menos un producto en la sección Productos, o importa tus ventas desde un CSV.</p>
      </Drawer>
    );
  }
  return (
    <Drawer title="Registrar venta" onClose={onClose}>
      <form className="gm-form" onSubmit={submit} noValidate>
        <div className="gm-form-row">
          <Field label="Fecha" error={err.day}><input className="gm-input" type="date" max={data.today} value={f.day} aria-invalid={!!err.day} onChange={(e) => setF({ ...f, day: e.target.value })} /></Field>
          <Field label="Hora (local)" error={err.time}><input className="gm-input" type="time" value={f.time} aria-invalid={!!err.time} onChange={(e) => setF({ ...f, time: e.target.value })} /></Field>
        </div>
        <div className="gm-form-row">
          <Field label="Canal"><select className="gm-select" value={f.channel} onChange={(e) => setF({ ...f, channel: e.target.value })}>{Object.entries(CANALES).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select></Field>
          <Field label="Estado"><select className="gm-select" value={f.status} onChange={(e) => setF({ ...f, status: e.target.value })}><option value="pagada">Pagada</option><option value="pendiente">Pendiente de pago</option></select></Field>
        </div>
        <fieldset className="gm-form" style={{ border: 0, padding: 0, margin: 0 }}>
          <legend className="gm-small gm-dim" style={{ marginBottom: 6 }}>Productos</legend>
          {items.map((it, i) => (
            <div key={i} className="gm-line-item">
              <select className="gm-select" aria-label={`Producto ${i + 1}`} value={it.productId} onChange={(e) => setItems(items.map((x, j) => (j === i ? { ...x, productId: e.target.value } : x)))}>
                {active.map((p) => <option key={p.id} value={p.id}>{p.name} · {pesos2(p.price)}</option>)}
              </select>
              <input className="gm-input" aria-label={`Cantidad ${i + 1}`} inputMode="numeric" value={it.qty} aria-invalid={!!err[`items.${i}.qty`]} onChange={(e) => setItems(items.map((x, j) => (j === i ? { ...x, qty: e.target.value } : x)))} />
              <button type="button" className="gm-btn gm-btn-ghost gm-btn-sm" aria-label="Quitar producto" disabled={items.length === 1} onClick={() => setItems(items.filter((_, j) => j !== i))}><IcX className="gm-lock" /></button>
              {err[`items.${i}.qty`] && <span className="gm-err">{err[`items.${i}.qty`]}</span>}
            </div>
          ))}
          <button type="button" className="gm-btn gm-btn-sm" style={{ justifySelf: "start" }} onClick={() => setItems([...items, { productId: active[0].id, qty: "1" }])}><IcPlus className="gm-lock" />Agregar producto</button>
        </fieldset>
        <Field label="Descuento al pedido (%)" error={err.discountPct}><input className="gm-input" inputMode="decimal" value={f.discountPct} aria-invalid={!!err.discountPct} onChange={(e) => setF({ ...f, discountPct: e.target.value })} /></Field>
        <div className="gm-total">
          <p><span className="gm-dim">Subtotal</span><b>{pesos2(subtotal)}</b></p>
          <p><span className="gm-dim">Descuento</span><b>{discount ? `−${pesos2(discount)}` : pesos2(0)}</b></p>
          <p><span>Ingreso (sin IVA)</span><b>{pesos2(net)}</b></p>
          <p className="big"><span>Total a cobrar con IVA</span><b>{pesos2(Math.round(net * (1 + IVA)))}</b></p>
        </div>
        <p className="gm-small gm-mute">El precio se guarda tal como está hoy: si después cambias el precio del producto, esta venta no cambia.</p>
        <div className="gm-actions"><button className="gm-btn gm-btn-pri" type="submit">Guardar venta</button><button className="gm-btn" type="button" onClick={onClose}>Cancelar</button></div>
      </form>
    </Drawer>
  );
}

export function ImportDrawer({ onClose }: { onClose: () => void }) {
  const run = useAction();
  const input = useRef<HTMLInputElement>(null);
  const [file, setFile] = useState<{ name: string; text: string } | null>(null);
  const [res, setRes] = useState<ImportResult | null>(null);
  const [over, setOver] = useState(false);

  const load = async (f: File | undefined) => {
    if (!f) return;
    if (f.size > 2_000_000) { setRes({ sales: 0, rows: 0, products: 0, errors: [{ line: 0, msg: "El archivo pesa más de 2 MB." }] }); return; }
    const text = await f.text();
    setFile({ name: f.name, text });
    const r = run(() => importCsv(text, true));
    setRes(r.ok ? r.value : null);
  };
  const confirm = () => {
    if (!file) return;
    const r = run(() => importCsv(file.text), "Ventas importadas.");
    if (r.ok && !r.value.errors.length) onClose();
  };
  const summary = useMemo(() => res && !res.errors.length && `${pl(res.rows, "fila", "filas")} → ${pl(res.sales, "venta", "ventas")}${res.products ? ` y ${pl(res.products, "producto nuevo", "productos nuevos")}` : ""}.`, [res]);

  return (
    <Drawer title="Importar ventas desde CSV" onClose={onClose}>
      <p className="gm-dim gm-small">
        Una fila por producto vendido. Las filas con el mismo folio forman una venta. Si una sola fila tiene un error, no se importa nada:
        así no quedan ventas a medias.
      </p>
      <button type="button" className="gm-link gm-small" style={{ justifySelf: "start" }} onClick={() => download("plantilla-ghostmetrics.csv", PLANTILLA_CSV)}>Descargar plantilla CSV</button>
      <div
        className={`gm-drop ${over ? "is-over" : ""}`}
        role="button" tabIndex={0}
        onClick={() => input.current?.click()}
        onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); input.current?.click(); } }}
        onDragOver={(e) => { e.preventDefault(); setOver(true); }}
        onDragLeave={() => setOver(false)}
        onDrop={(e) => { e.preventDefault(); setOver(false); load(e.dataTransfer.files[0]); }}
      >
        <IcUpload className="gm-lock" />
        {file ? <strong>{file.name}</strong> : <span>Arrastra tu archivo .csv o haz clic para elegirlo</span>}
        <span className="gm-small gm-mute">Columnas: fecha, hora, folio, producto, categoria, cantidad, precio_unitario, estado, canal</span>
      </div>
      <input ref={input} type="file" accept=".csv,text/csv" hidden onChange={(e) => load(e.target.files?.[0])} />
      {res && res.errors.length > 0 && (
        <div className="gm-alert bad" role="alert">
          <div style={{ display: "grid", gap: 8, width: "100%" }}>
            <strong>{res.errors.length} {res.errors.length === 1 ? "fila tiene" : "filas tienen"} errores. Corrígelas y vuelve a subir el archivo.</strong>
            <div className="gm-errlist">{res.errors.slice(0, 50).map((e, i) => <span key={i}>{e.line ? `Línea ${e.line}: ` : ""}{e.msg}</span>)}</div>
          </div>
        </div>
      )}
      {summary && <div className="gm-alert info">Listo para importar: {summary}</div>}
      <div className="gm-actions">
        <button className="gm-btn gm-btn-pri" type="button" disabled={!summary} onClick={confirm}>Importar</button>
        <button className="gm-btn" type="button" onClick={onClose}>Cancelar</button>
      </div>
    </Drawer>
  );
}

export function SaleDetail({ s, onClose, onStatus, canEdit }: { s: Sale; onClose: () => void; onStatus: (st: SaleStatus) => void; canEdit: boolean }) {
  const { org } = useApp();
  const sub = s.items.reduce((a, x) => a + x.qty * x.unitPrice, 0);
  const net = saleNet(s);
  return (
    <Drawer title={`Venta ${s.folio}`} onClose={onClose}>
      <div className="gm-actions"><StatusBadge s={s.status} /><span className="gm-dim gm-small">{s.day} · {horaLocal(s.soldAt, org.tz)} · {CANALES[s.channel]}</span></div>
      <div className="gm-table-wrap">
        <table className="gm-table">
          <thead><tr><th>Producto</th><th className="r">Cant.</th><th className="r">Precio</th><th className="r">Importe</th></tr></thead>
          <tbody>{s.items.map((x, i) => <tr key={i}><td>{x.name}</td><td className="num">{x.qty}</td><td className="num">{pesos2(x.unitPrice)}</td><td className="num">{pesos2(x.qty * x.unitPrice)}</td></tr>)}</tbody>
        </table>
      </div>
      <div className="gm-total">
        <p><span className="gm-dim">Subtotal</span><b>{pesos2(sub)}</b></p>
        <p><span className="gm-dim">Descuento</span><b>{s.discount ? `−${pesos2(s.discount)}` : pesos2(0)}</b></p>
        <p><span>Ingreso (sin IVA)</span><b>{pesos2(net)}</b></p>
        <p className="big"><span>Total con IVA</span><b>{pesos2(Math.round(net * (1 + IVA)))}</b></p>
      </div>
      <p className="gm-small gm-mute">{s.status === "pagada" ? "Cuenta como ingreso." : "No cuenta como ingreso: solo las ventas pagadas suman."}</p>
      {canEdit && (
        <Field label="Cambiar estado">
          <select className="gm-select" value={s.status} onChange={(e) => onStatus(e.target.value as SaleStatus)}>
            {Object.entries(ESTADOS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
          </select>
        </Field>
      )}
    </Drawer>
  );
}
