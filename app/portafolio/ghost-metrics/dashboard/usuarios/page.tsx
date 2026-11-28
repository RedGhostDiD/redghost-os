"use client";

import { useState } from "react";
import { can as canRole, ROLE_ORDER, ROLES, type Action } from "../../_lib/data";
import { IcPlus } from "../../_lib/icons";
import { fechaMedia, localDay } from "../../_lib/dates";
import { useApp } from "../../_lib/Shell";
import { inviteMember, removeMember, setMemberRole, useGM } from "../../_lib/store";
import type { Role } from "../../_lib/types";
import { Drawer, Field, initials, Locked, useAction } from "../../_lib/ui";

const PERMISOS: { a: Action; label: string }[] = [
  { a: "sales.create", label: "Registrar e importar ventas" },
  { a: "sales.status", label: "Cambiar el estado de una venta" },
  { a: "products.edit", label: "Editar productos y precios" },
  { a: "analytics.view", label: "Ver analíticas" },
  { a: "reports.export", label: "Generar y exportar reportes" },
  { a: "members.manage", label: "Invitar y administrar usuarios" },
  { a: "settings.edit", label: "Editar datos del negocio" },
  { a: "org.plan", label: "Cambiar el plan" },
];

function Invite({ onClose }: { onClose: () => void }) {
  const run = useAction();
  const [f, setF] = useState({ name: "", email: "", role: "analyst" });
  const [err, setErr] = useState<Record<string, string>>({});
  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const r = run(() => inviteMember(f), `${f.name || "La persona"} ya es miembro del negocio.`);
    if (r.ok) onClose(); else setErr(r.fields ?? {});
  };
  return (
    <Drawer title="Invitar a un miembro" onClose={onClose}>
      <form className="gm-form" onSubmit={submit} noValidate>
        <Field label="Nombre" error={err.name}><input className="gm-input" value={f.name} aria-invalid={!!err.name} onChange={(e) => setF({ ...f, name: e.target.value })} /></Field>
        <Field label="Correo" error={err.email}><input className="gm-input" type="email" value={f.email} aria-invalid={!!err.email} onChange={(e) => setF({ ...f, email: e.target.value })} /></Field>
        <Field label="Rol">
          <select className="gm-select" value={f.role} onChange={(e) => setF({ ...f, role: e.target.value })}>
            {(["admin", "analyst", "viewer"] as Role[]).map((r) => <option key={r} value={r}>{ROLES[r].name} — {ROLES[r].desc}</option>)}
          </select>
        </Field>
        <p className="gm-small gm-mute">En la demo no se envía ningún correo: la persona queda agregada al momento, como «Invitado» hasta que entre por primera vez.</p>
        <div className="gm-actions"><button className="gm-btn gm-btn-pri" type="submit">Invitar</button><button className="gm-btn" type="button" onClick={onClose}>Cancelar</button></div>
      </form>
    </Drawer>
  );
}

export default function Usuarios() {
  const { user, org, plan, role, can } = useApp();
  const { members } = useGM();
  const run = useAction();
  const [invite, setInvite] = useState(false);

  if (!plan.users) {
    return <Locked title="Gestión de usuarios" plan="business">Invita a tu equipo con roles Owner, Admin, Analyst o Viewer, y cada quien ve solo lo que le corresponde. Disponible en el plan Business.</Locked>;
  }
  if (!can("members.view")) {
    return <Locked title="Sin acceso a Usuarios">Solo los roles Owner y Admin administran a los miembros del negocio.</Locked>;
  }
  const manage = can("members.manage");
  const sorted = [...members].sort((a, b) => ROLE_ORDER.indexOf(a.role) - ROLE_ORDER.indexOf(b.role) || a.user.name.localeCompare(b.user.name));

  return (
    <>
      <div className="gm-page-head">
        <div><h1>Usuarios</h1><p>Miembros de {org.name} y sus permisos.</p></div>
        {manage && <button className="gm-btn gm-btn-pri" onClick={() => setInvite(true)}><IcPlus className="gm-lock" />Invitar</button>}
      </div>

      <section className="gm-card">
        <div className="gm-card-head"><div><h2>Miembros</h2><p>{members.length} {members.length === 1 ? "persona" : "personas"} con acceso a este negocio</p></div></div>
        <div className="gm-table-wrap">
          <table className="gm-table">
            <thead><tr><th>Nombre</th><th>Correo electrónico</th><th>Rol</th><th>Incorporación</th><th>Estado</th>{manage && <th><span className="sr-only">Acciones</span></th>}</tr></thead>
            <tbody>
              {sorted.map((m) => {
                const self = m.userId === user.id;
                const locked = self || (role !== "owner" && m.role === "owner");
                return (
                  <tr key={m.userId}>
                    <td><span style={{ display: "flex", alignItems: "center", gap: 10 }}><span className="gm-avatar sm">{initials(m.user.name)}</span>{m.user.name}{self && <span className="gm-badge plain">Tú</span>}</span></td>
                    <td className="gm-dim">{m.user.email}</td>
                    <td>
                      {manage && !locked ? (
                        <select className="gm-select" style={{ height: 32, width: 140 }} aria-label={`Rol de ${m.user.name}`} value={m.role}
                          onChange={(e) => run(() => setMemberRole(m.userId, e.target.value as Role), `${m.user.name} ahora es ${ROLES[e.target.value as Role].name}.`)}>
                          {ROLE_ORDER.filter((r) => role === "owner" || r !== "owner").map((r) => <option key={r} value={r}>{ROLES[r].name}</option>)}
                        </select>
                      ) : <span className="gm-badge role plain">{ROLES[m.role].name}</span>}
                    </td>
                    <td className="mono">{m.joinedAt ? fechaMedia(localDay(m.joinedAt, org.tz)) : "—"}</td>
                    <td>{m.invited ? <span className="gm-badge invitado">Invitado</span> : <span className="gm-badge activo">Activo</span>}</td>
                    {manage && (
                      <td className="r">
                        {!locked && <button className="gm-btn gm-btn-danger gm-btn-sm" onClick={() => { if (confirm(`¿Quitar a ${m.user.name} de ${org.name}? Perderá el acceso a sus datos.`)) run(() => removeMember(m.userId), `${m.user.name} ya no tiene acceso.`); }}>Quitar</button>}
                      </td>
                    )}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      <section className="gm-card">
        <div className="gm-card-head"><div><h2>Permisos por rol</h2><p>La interfaz oculta lo que tu rol no puede hacer, y cada acción vuelve a comprobarlo al guardar.</p></div></div>
        <div className="gm-table-wrap">
          <table className="gm-table gm-matrix">
            <thead><tr><th>Permiso</th>{ROLE_ORDER.map((r) => <th key={r}>{ROLES[r].name}</th>)}</tr></thead>
            <tbody>
              {PERMISOS.map((x) => (
                <tr key={x.a}>
                  <td>{x.label}</td>
                  {ROLE_ORDER.map((r) => (
                    <td key={r}>{canRole(r, x.a) ? <><span className="gm-dot-yes" aria-hidden="true" /><span className="sr-only">Sí</span></> : <><span className="gm-dot-no" aria-hidden="true" /><span className="sr-only">No</span></>}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="gm-small gm-mute" style={{ marginTop: 12 }}>Todos los roles ven el resumen, las ventas y los productos. Un negocio siempre conserva al menos un Owner.</p>
      </section>
      {invite && <Invite onClose={() => setInvite(false)} />}
    </>
  );
}
