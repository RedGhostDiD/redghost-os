"use client";

import { useMemo, useState } from "react";
import { entero, pesos, telefonoBonito, type Cliente, type Reserva } from "../../_lib/data";
import { fechaCorta, hora } from "../../_lib/fechas";
import { PageHead, cuenta, useNombres, usePanel, usePanelUI } from "../../_lib/Panel";
import { fusionarClientes, guardarCliente, posiblesDuplicados } from "../../_lib/store";
import { EstadoBadge, Field, IcAlert, Modal, useAction } from "../../_lib/ui";

interface Ficha { c: Cliente; visitas: number; faltas: number; gasto: number; ultima?: number; proxima?: Reserva; historial: Reserva[] }

function Detalle({ f, onClose }: { f: Ficha; onClose: () => void }) {
  const { data, org, can } = usePanel();
  const ui = usePanelUI();
  const run = useAction();
  const n = useNombres(data);
  const [d, setD] = useState({ nombre: f.c.nombre, telefono: f.c.telefono ? telefonoBonito(f.c.telefono) : "", email: f.c.email ?? "", notas: f.c.notas ?? "" });
  const [errs, setErrs] = useState<Record<string, string>>({});
  const puede = can("customers.write");
  return (
    <div style={{ display: "grid", gap: 18 }}>
      <div className="gbx-card-meta">
        <span>{f.visitas} {f.visitas === 1 ? "visita" : "visitas"}</span>
        {f.gasto > 0 && <span>{pesos(f.gasto)} en total</span>}
        {f.faltas > 0 && <span className="gb-redt">{f.faltas} sin llegar</span>}
      </div>
      <form className="gb-form" noValidate onSubmit={async (e) => {
        e.preventDefault();
        const r = await run(() => guardarCliente(f.c.id, d), "Cliente actualizado.");
        if (r.ok) onClose(); else setErrs(r.fields ?? {});
      }}>
        <fieldset disabled={!puede} style={{ border: 0, padding: 0, margin: 0, display: "grid", gap: 14 }}>
          <div className="gb-form-2">
            <Field label="Nombre" error={errs.nombre}><input className="gb-input" value={d.nombre} onChange={(e) => setD({ ...d, nombre: e.target.value })} aria-invalid={!!errs.nombre} /></Field>
            <Field label="Teléfono" error={errs.telefono}><input className="gb-input" type="tel" value={d.telefono} onChange={(e) => setD({ ...d, telefono: e.target.value })} aria-invalid={!!errs.telefono} /></Field>
          </div>
          <Field label="Correo" error={errs.email}><input className="gb-input" type="email" value={d.email} onChange={(e) => setD({ ...d, email: e.target.value })} /></Field>
          <Field label="Notas internas" hint="Preferencias, alergias, lo que el equipo deba saber. El cliente no las ve."><textarea className="gb-textarea" value={d.notas} maxLength={300} onChange={(e) => setD({ ...d, notas: e.target.value })} /></Field>
        </fieldset>
        {puede && <div className="gb-actions"><button className="gb-btn gb-btn-pri">Guardar</button></div>}
      </form>
      <div>
        <p className="gb-small gb-mute" style={{ marginBottom: 8 }}>Historial</p>
        <div className="gbx-list">
          {f.historial.slice(0, 8).map((r) => (
            <button key={r.id} type="button" className="gbx-row" onClick={() => { onClose(); ui.abrir(r.id); }}>
              <span className="gbx-row-t">{hora(r.desde, org.tz)}<small>{fechaCorta(r.desde, org.tz)}</small></span>
              <span><b>{n.servicio(r)}</b><span>{n.recurso(r)}</span></span>
              <span className="gbx-row-actions"><EstadoBadge estado={r.estado} /></span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

export default function Clientes() {
  const { data, org, can } = usePanel();
  const run = useAction();
  const n = useNombres(data);
  const [q, setQ] = useState("");
  const [abierto, setAbierto] = useState<string | null>(null);
  const [verDup, setVerDup] = useState(false);

  const fichas = useMemo(() => {
    const por = new Map<string, Reserva[]>();
    for (const r of data.reservas) { const xs = por.get(r.clienteId); if (xs) xs.push(r); else por.set(r.clienteId, [r]); }
    return data.clientes.map<Ficha>((c) => {
      const xs = por.get(c.id) ?? [];
      const hechas = xs.filter((r) => r.estado === "completed");
      return {
        c, visitas: hechas.length, faltas: xs.filter((r) => r.estado === "no_show").length,
        gasto: hechas.reduce((s, r) => s + n.ingreso(r), 0),
        ultima: hechas.at(-1)?.desde,
        proxima: xs.find((r) => r.desde > data.ahora && cuenta(r.estado)),
        historial: [...xs].reverse(),
      };
    }).sort((a, b) => (b.ultima ?? 0) - (a.ultima ?? 0));
  }, [data, n]);
  const dups = useMemo(() => (can("customers.write") ? posiblesDuplicados(data.clientes) : []), [data.clientes, can]);
  const vis = (id: string) => fichas.find((f) => f.c.id === id)?.visitas ?? 0;

  const t = q.trim().toLowerCase();
  const dig = t.replace(/\D/g, "");
  const lista = t ? fichas.filter((f) => f.c.nombre.toLowerCase().includes(t) || (dig.length >= 3 && f.c.telefono.includes(dig)) || f.c.email?.toLowerCase().includes(t)) : fichas;
  const sel = fichas.find((f) => f.c.id === abierto);

  return (
    <section className="gbx-page">
      <PageHead title="Clientes" sub={`${entero(data.clientes.length)} clientes · se unen por teléfono, sin duplicarse`} />
      {dups.length > 0 && (
        <div className="gbx-note">
          <IcAlert />
          <span style={{ flex: 1 }}>Encontramos {dups.length} {dups.length === 1 ? "posible cliente repetido" : "posibles clientes repetidos"} con distinto teléfono.</span>
          <button type="button" className="gb-btn gb-btn-sm gb-btn-out" onClick={() => setVerDup(true)}>Revisar</button>
        </div>
      )}
      <div className="gbx-inner">
        <div className="gbx-filters">
          <input className="gb-input" type="search" placeholder="Buscar por nombre, teléfono o correo" aria-label="Buscar clientes" value={q} onChange={(e) => setQ(e.target.value)} />
        </div>
        {lista.length ? (
          <div className="gbx-table-wrap">
            <table className="gbx-table">
              <thead><tr><th>Cliente</th><th>Teléfono</th><th>Visitas</th>{org.modo === "staff" && <th>Ha gastado</th>}<th>Última visita</th><th>Próxima</th></tr></thead>
              <tbody>
                {lista.slice(0, 120).map((f) => (
                  <tr key={f.c.id} tabIndex={0} onClick={() => setAbierto(f.c.id)} onKeyDown={(e) => e.key === "Enter" && setAbierto(f.c.id)}>
                    <td><b>{f.c.nombre}</b>{f.c.email && <small>{f.c.email}</small>}</td>
                    <td className="gbx-mono">{f.c.telefono ? telefonoBonito(f.c.telefono) : "—"}</td>
                    <td>{f.visitas}{f.faltas > 0 && <small className="gb-redt">{f.faltas} sin llegar</small>}</td>
                    {org.modo === "staff" && <td>{f.gasto ? pesos(f.gasto) : "—"}</td>}
                    <td>{f.ultima ? fechaCorta(f.ultima, org.tz) : "—"}</td>
                    <td>{f.proxima ? <span className="gb-green">{fechaCorta(f.proxima.desde, org.tz)}, {hora(f.proxima.desde, org.tz)}</span> : "—"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : <div className="gbx-empty-sm">Ningún cliente coincide con «{q}».</div>}
      </div>

      <Modal open={!!sel} onClose={() => setAbierto(null)} title={sel?.c.nombre ?? "Cliente"} wide>
        {sel && <Detalle key={sel.c.id} f={sel} onClose={() => setAbierto(null)} />}
      </Modal>
      <Modal open={verDup} onClose={() => setVerDup(false)} title="Posibles clientes repetidos" wide>
        {verDup && (
          <div style={{ display: "grid", gap: 14 }}>
            <p className="gb-dim gb-small">Al fusionar, el registro que conservas se queda con su teléfono y recibe todas las reservaciones del otro. Esto no se puede deshacer.</p>
            {dups.length === 0 && <div className="gbx-empty-sm">Ya no hay repetidos. ¡Listo!</div>}
            {dups.map(([a, b, por]) => (
              <div key={a.id + b.id} className="gbx-inner" style={{ gap: 12 }}>
                <span className="gb-badge is-orange" style={{ justifySelf: "start" }}>{por}</span>
                <div className="gbx-grid-2 is-even" style={{ gap: 12 }}>
                  {[[a, b], [b, a]].map(([queda, sale]) => (
                    <div key={queda.id} style={{ display: "grid", gap: 8 }}>
                      <span><b>{queda.nombre}</b><br /><span className="gb-dim gb-small">{queda.telefono ? telefonoBonito(queda.telefono) : "Sin teléfono"} · {vis(queda.id)} visitas{queda.email ? ` · ${queda.email}` : ""}</span></span>
                      <button type="button" className="gb-btn gb-btn-sm gb-btn-out" onClick={() => run(() => fusionarClientes(queda.id, sale.id), `Se fusionó en ${queda.nombre}.`)}>Conservar este</button>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}
      </Modal>
    </section>
  );
}
