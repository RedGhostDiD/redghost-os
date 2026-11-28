"use client";

import { useMemo, useState } from "react";
import { CANALES, ESTADOS, entero, pesos, pesos2 } from "../../_lib/data";
import { download, toCsv } from "../../_lib/csv";
import { horaLocal } from "../../_lib/dates";
import { IcDownload, IcLock, IcPlus, IcSales, IcUpload } from "../../_lib/icons";
import { inRange, saleNet, summarize } from "../../_lib/metrics";
import { ImportDrawer, NewSaleDrawer, SaleDetail, saleTitle, StatusBadge } from "../../_lib/sales-ui";
import { PageHead, useApp, useAppSearch } from "../../_lib/Shell";
import { assertExport, logReport, setSaleStatus } from "../../_lib/store";
import type { Channel, SaleStatus } from "../../_lib/types";
import { Empty, RangeNote, SortTh, useAction, usePeriod, useSearch } from "../../_lib/ui";

const PAGE = 25;
type SortK = "date" | "amount" | "folio";

export default function Ventas() {
  const { org, plan, data, can } = useApp();
  const p = usePeriod(org.plan, data.today);
  const run = useAction();
  const { q, setQ } = useAppSearch();
  const search = useSearch();
  const qEstado = new URLSearchParams(search).get("estado");
  const [estadoSel, setEstado] = useState<SaleStatus | "" | null>(null);
  const estado: SaleStatus | "" = estadoSel ?? (qEstado && qEstado in ESTADOS ? (qEstado as SaleStatus) : "");
  const [canal, setCanal] = useState<Channel | "">("");
  const [sort, setSort] = useState<{ k: SortK; dir: 1 | -1 }>({ k: "date", dir: -1 });
  const filterKey = JSON.stringify([q, estado, canal, sort, p.range]);
  const [pageSt, setPageSt] = useState({ key: "", n: 0 });
  const page = pageSt.key === filterKey ? pageSt.n : 0; // any filter change goes back to page 1
  const setPage = (n: number) => setPageSt({ key: filterKey, n });
  const [drawer, setDrawer] = useState<"sale" | "import" | null>(null);
  const [openId, setOpenId] = useState<string | null>(null);


  const rows = useMemo(() => {
    const needle = q.trim().toLowerCase();
    const list = inRange(data.sales, p.range).filter((s) =>
      (!estado || s.status === estado) &&
      (!canal || s.channel === canal) &&
      (!needle || s.folio.toLowerCase().includes(needle) || s.items.some((x) => x.name.toLowerCase().includes(needle))),
    );
    const key = (s: (typeof list)[number]) => (sort.k === "amount" ? saleNet(s) : sort.k === "folio" ? s.folio : s.soldAt);
    return list.sort((a, b) => (key(a) < key(b) ? -sort.dir : key(a) > key(b) ? sort.dir : 0));
  }, [data.sales, p.range, q, estado, canal, sort]);

  const sum = useMemo(() => summarize(rows), [rows]);
  const pages = Math.max(1, Math.ceil(rows.length / PAGE));
  const shown = rows.slice(page * PAGE, page * PAGE + PAGE);
  const open = openId ? data.sales.find((s) => s.id === openId) : undefined;
  const canCsv = plan.export.includes("csv") && can("reports.export");

  const exportCsv = () => {
    const r = run(() => {
      assertExport("csv");
      const csv = toCsv(
        ["folio", "fecha", "hora", "estado", "canal", "producto", "categoria", "cantidad", "precio_unitario", "descuento_pedido", "ingreso_pedido_sin_iva"],
        rows.flatMap((s) => s.items.map((x, i) => [
          s.folio, s.day, horaLocal(s.soldAt, org.tz), s.status, s.channel, x.name, data.catNames.get(x.categoryId) ?? "",
          x.qty, (x.unitPrice / 100).toFixed(2), i === 0 ? (s.discount / 100).toFixed(2) : "", i === 0 ? (saleNet(s) / 100).toFixed(2) : "",
        ])),
      );
      download(`ventas-${org.name.toLowerCase().replace(/\s+/g, "-")}-${p.range.from}_${p.range.to}.csv`, csv);
      logReport({ kind: "ventas", from: p.range.from, to: p.range.to, format: "csv" });
    });
    return r;
  };

  return (
    <>
      <PageHead title="Ventas" sub={`Historial de transacciones de ${org.name}.`}>
          {can("sales.import") && <button className="gm-btn" onClick={() => setDrawer("import")}><IcUpload className="gm-lock" />Importar CSV</button>}
          <button className="gm-btn" onClick={exportCsv} disabled={!canCsv || !rows.length} title={canCsv ? undefined : !can("reports.export") ? "Tu rol no puede exportar" : "Exportación CSV desde el plan Professional"}>
            {canCsv ? <IcDownload className="gm-lock" /> : <IcLock className="gm-lock" />}Exportar CSV
          </button>
          {can("sales.create") && <button className="gm-btn gm-btn-pri" onClick={() => setDrawer("sale")}><IcPlus className="gm-lock" />Registrar venta</button>}
      </PageHead>

      <section className="gm-card">
        <div className="gm-filters" style={{ marginBottom: 12 }}>
          <label className="sr-only" htmlFor="gm-q">Buscar</label>
          <input id="gm-q" className="gm-input" type="search" style={{ maxWidth: 280, height: 36 }} placeholder="Buscar folio o producto" value={q} onChange={(e) => setQ(e.target.value)} />
          <label className="sr-only" htmlFor="gm-estado">Estado</label>
          <select id="gm-estado" className="gm-select" style={{ width: 170, height: 36 }} value={estado} onChange={(e) => setEstado(e.target.value as SaleStatus | "")}>
            <option value="">Todos los estados</option>
            {Object.entries(ESTADOS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
          </select>
          <label className="sr-only" htmlFor="gm-canal">Canal</label>
          <select id="gm-canal" className="gm-select" style={{ width: 180, height: 36 }} value={canal} onChange={(e) => setCanal(e.target.value as Channel | "")}>
            <option value="">Todos los canales</option>
            {Object.entries(CANALES).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
          </select>
          {(q || estado || canal) && <button className="gm-btn gm-btn-ghost gm-btn-sm" onClick={() => { setQ(""); setEstado(""); setCanal(""); }}>Limpiar filtros</button>}
        </div>
        <RangeNote plan={org.plan} today={data.today} />

        {rows.length ? (
          <>
            <div className="gm-table-wrap" style={{ marginTop: 12 }}>
              <table className="gm-table">
                <thead>
                  <tr>
                    <SortTh k="folio" label="Folio" sort={sort} setSort={setSort} />
                    <SortTh k="date" label="Fecha" sort={sort} setSort={setSort} />
                    <th>Producto</th>
                    <th>Canal</th>
                    <SortTh k="amount" label="Importe" sort={sort} setSort={setSort} className="r" />
                    <th>Estado</th>
                  </tr>
                </thead>
                <tbody>
                  {shown.map((s) => (
                    <tr key={s.id}>
                      <td className="mono"><button className="gm-row-btn mono" onClick={() => setOpenId(s.id)}>{s.folio}</button></td>
                      <td className="mono">{s.day} · {horaLocal(s.soldAt, org.tz)}</td>
                      <td>{saleTitle(s)}</td>
                      <td className="gm-dim">{CANALES[s.channel]}</td>
                      <td className="num">{pesos2(saleNet(s))}</td>
                      <td><StatusBadge s={s.status} /></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="gm-table-foot">
              <span>{entero(rows.length)} ventas · {entero(sum.orders)} pagadas · ingresos {pesos(sum.revenue)}</span>
              <span className="gm-actions">
                <button className="gm-btn gm-btn-sm" disabled={page === 0} onClick={() => setPage(page - 1)}>Anterior</button>
                <span>Página {page + 1} de {pages}</span>
                <button className="gm-btn gm-btn-sm" disabled={page >= pages - 1} onClick={() => setPage(page + 1)}>Siguiente</button>
              </span>
            </div>
          </>
        ) : (
          <Empty icon={<IcSales />} title={data.sales.length ? "Ninguna venta coincide" : "Todavía no hay ventas"}>
            {data.sales.length ? "Prueba con otro periodo o quita algún filtro." : "Registra una venta o importa tu historial desde un CSV."}
          </Empty>
        )}
      </section>

      {drawer === "sale" && <NewSaleDrawer onClose={() => setDrawer(null)} />}
      {drawer === "import" && <ImportDrawer onClose={() => setDrawer(null)} />}
      {open && <SaleDetail s={open} canEdit={can("sales.status")} onClose={() => setOpenId(null)} onStatus={(st) => run(() => setSaleStatus(open.id, st), `Venta ${open.folio}: ${ESTADOS[st].toLowerCase()}`)} />}
    </>
  );
}
