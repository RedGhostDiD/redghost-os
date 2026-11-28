"use client";

import { useMemo, useState } from "react";
import { entero, pesos, pesos2, SERIE, SERIE_OTROS } from "../../_lib/data";
import { CompareChart } from "../../_lib/charts";
import { CatIcon, IcPlus, IcProducts } from "../../_lib/icons";
import { allocate, autoGran, byCategory, byProduct, compareSeries, delta, inRange, summarize } from "../../_lib/metrics";
import { PageHead, useApp } from "../../_lib/Shell";
import { addCategory, saveProduct, setProductActive } from "../../_lib/store";
import type { Product, Sale } from "../../_lib/types";
import { Delta, Drawer, Empty, Field, RangeNote, SortTh, useAction, usePeriod } from "../../_lib/ui";

type SortK = "revenue" | "units" | "name" | "price";

function ProductDrawer({ product, onClose }: { product?: Product; onClose: () => void }) {
  const { data } = useApp();
  const run = useAction();
  const [f, setF] = useState({
    name: product?.name ?? "", sku: product?.sku ?? "", categoryId: product?.categoryId ?? data.categories[0]?.id ?? "",
    price: product ? (product.price / 100).toFixed(2) : "",
  });
  const [err, setErr] = useState<Record<string, string>>({});
  const [newCat, setNewCat] = useState("");
  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const r = run(() => saveProduct(f, product?.id), product ? "Producto actualizado." : "Producto agregado.");
    if (r.ok) onClose(); else setErr(r.fields ?? {});
  };
  return (
    <Drawer title={product ? "Editar producto" : "Nuevo producto"} onClose={onClose}>
      <form className="gm-form" onSubmit={submit} noValidate>
        <Field label="Nombre" error={err.name}><input className="gm-input" value={f.name} aria-invalid={!!err.name} onChange={(e) => setF({ ...f, name: e.target.value })} /></Field>
        <div className="gm-form-row">
          <Field label="SKU" error={err.sku}><input className="gm-input" value={f.sku} disabled={!!product} aria-invalid={!!err.sku} onChange={(e) => setF({ ...f, sku: e.target.value })} /></Field>
          <Field label="Precio sin IVA (MXN)" error={err.price}><input className="gm-input" inputMode="decimal" value={f.price} aria-invalid={!!err.price} onChange={(e) => setF({ ...f, price: e.target.value })} /></Field>
        </div>
        <Field label="Categoría" error={err.categoryId}>
          <select className="gm-select" value={f.categoryId} disabled={!!product} onChange={(e) => setF({ ...f, categoryId: e.target.value })}>
            {!data.categories.length && <option value="">Crea una categoría primero</option>}
            {data.categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select>
        </Field>
        {!product && (
          <div className="gm-form-row" style={{ alignItems: "end" }}>
            <Field label="Nueva categoría"><input className="gm-input" value={newCat} onChange={(e) => setNewCat(e.target.value)} /></Field>
            <button type="button" className="gm-btn" disabled={!newCat.trim()} onClick={() => { const r = run(() => addCategory(newCat), "Categoría creada."); if (r.ok) { setF({ ...f, categoryId: r.value }); setNewCat(""); } }}>Crear categoría</button>
          </div>
        )}
        {product && <p className="gm-small gm-mute">Cambiar el precio solo afecta las ventas nuevas. Las ventas anteriores guardaron el precio con el que se vendieron.</p>}
        <div className="gm-actions"><button className="gm-btn gm-btn-pri" type="submit">Guardar</button><button className="gm-btn" type="button" onClick={onClose}>Cancelar</button></div>
      </form>
    </Drawer>
  );
}

/** One product's sales as if it were the whole business: its own lines, with its share of each order discount. */
function onlyProduct(sales: Sale[], id: string): Sale[] {
  const out: Sale[] = [];
  for (const s of sales) {
    const i = s.items.findIndex((x) => x.productId === id);
    if (i < 0) continue;
    const net = allocate(s)[i];
    const line = s.items[i];
    out.push({ ...s, items: [line], discount: line.qty * line.unitPrice - net });
  }
  return out;
}

function ProductPerf({ product, onClose }: { product: Product; onClose: () => void }) {
  const { org, data, plan } = useApp();
  const p = usePeriod(org.plan, data.today);
  const v = useMemo(() => {
    const mine = onlyProduct(data.sales, product.id);
    const gran = autoGran(p.days);
    const all = summarize(inRange(data.sales, p.range)).revenue;
    const a = summarize(inRange(mine, p.range));
    const b = summarize(inRange(mine, p.prev));
    return { a, b, gran, share: all ? a.revenue / all : 0, chart: compareSeries(mine, p.range, gran, "revenue") };
  }, [data.sales, product.id, p.range, p.prev, p.days]);
  const kpis = [
    { label: "Ingresos", v: pesos(v.a.revenue), d: delta(v.a.revenue, v.b.revenue) },
    { label: "Unidades vendidas", v: entero(v.a.units), d: delta(v.a.units, v.b.units) },
    { label: "Pedidos", v: entero(v.a.orders), d: delta(v.a.orders, v.b.orders) },
    { label: "Participación", v: `${(v.share * 100).toFixed(1)} %`, d: null },
  ];
  return (
    <Drawer title={product.name} onClose={onClose}>
      <div className="gm-prod">
        <Thumb cat={product.categoryId} index={data.categories.findIndex((c) => c.id === product.categoryId)} />
        <span>{data.catNames.get(product.categoryId)}<small>{product.sku} · {pesos2(product.price)} sin IVA</small></span>
        <span style={{ marginLeft: "auto" }}><StatusTag active={product.active} /></span>
      </div>
      <RangeNote plan={org.plan} today={data.today} />
      <div className="gm-prod-kpis">
        {kpis.map((k) => (
          <div key={k.label}><span>{k.label}</span><b>{k.v}</b>{plan.compare && k.d !== null && <Delta value={k.d} />}</div>
        ))}
      </div>
      <div>
        <div className="gm-card-head"><div><h3>Ingresos por {v.gran === "dia" ? "día" : v.gran === "semana" ? "semana" : "mes"}</h3><p>Con su parte de los descuentos de cada pedido</p></div></div>
        {v.a.orders ? <CompareChart data={v.chart} metric="revenue" compare={plan.compare} curLabel="Actual" prevLabel="Anterior" />
          : <Empty icon={<IcProducts />} title="Sin ventas en este periodo">Prueba con un periodo más largo desde la barra superior.</Empty>}
      </div>
    </Drawer>
  );
}

function Thumb({ cat, index }: { cat: string; index: number }) {
  const bg = index >= 0 && index < SERIE.length ? SERIE[index] : SERIE_OTROS;
  return <span className="gm-thumb" style={{ "--c": bg } as React.CSSProperties} aria-hidden="true"><CatIcon id={cat} /></span>;
}
const StatusTag = ({ active }: { active: boolean }) =>
  active ? <span className="gm-badge activo">Activo</span> : <span className="gm-badge">Inactivo</span>;

export default function Productos() {
  const { org, data, can, plan } = useApp();
  const p = usePeriod(org.plan, data.today);
  const run = useAction();
  const [cat, setCat] = useState("");
  const [sort, setSort] = useState<{ k: SortK; dir: 1 | -1 }>({ k: "revenue", dir: -1 });
  const [edit, setEdit] = useState<Product | "new" | null>(null);
  const [perf, setPerf] = useState<Product | null>(null);

  const v = useMemo(() => {
    const cur = inRange(data.sales, p.range);
    const stats = new Map(byProduct(cur).map((r) => [r.id, r]));
    const prev = new Map(byProduct(inRange(data.sales, p.prev)).map((r) => [r.id, r.revenue]));
    const list = data.products
      .filter((x) => !cat || x.categoryId === cat)
      .map((x) => ({ ...x, st: stats.get(x.id), prev: prev.get(x.id) ?? 0 }));
    const key = (x: (typeof list)[number]) => (sort.k === "name" ? x.name.toLowerCase() : sort.k === "price" ? x.price : sort.k === "units" ? x.st?.units ?? 0 : x.st?.revenue ?? 0);
    list.sort((a, b) => (key(a) < key(b) ? -sort.dir : key(a) > key(b) ? sort.dir : 0));
    return { list, cats: byCategory(cur, data.catNames) };
  }, [data, p.range, p.prev, cat, sort]);

  return (
    <>
      <PageHead title="Productos" sub="Catálogo y rendimiento de cada producto. Toca uno para ver su detalle.">
        {can("products.edit") && <button className="gm-btn gm-btn-pri" onClick={() => setEdit("new")}><IcPlus className="gm-lock" />Nuevo producto</button>}
      </PageHead>
      <RangeNote plan={org.plan} today={data.today} />

      {v.cats.length > 0 && (
        <section className="gm-cols gm-cols-4" aria-label="Categorías">
          {v.cats.slice(0, 4).map((c) => (
            <button key={c.id} type="button" className="gm-card gm-kpi" style={{ textAlign: "left", cursor: "pointer", borderColor: cat === c.id ? "var(--gm-cyan)" : undefined }} aria-pressed={cat === c.id} onClick={() => setCat(cat === c.id ? "" : c.id)}>
              <span className="gm-kpi-label"><span>{c.name}</span><span className="gm-mono">{(c.share * 100).toFixed(0)} %</span></span>
              <span className="gm-kpi-val">{pesos(c.revenue)}</span>
              <span className="gm-kpi-foot">{entero(c.units)} unidades · {entero(c.orders)} pedidos</span>
            </button>
          ))}
        </section>
      )}

      <section className="gm-card">
        <div className="gm-card-head">
          <div><h2>Catálogo</h2><p>{cat ? `Filtrado: ${data.catNames.get(cat)}` : `${data.products.length} productos`}</p></div>
          <label className="sr-only" htmlFor="gm-cat">Categoría</label>
          <select id="gm-cat" className="gm-select" style={{ width: 200, height: 36 }} value={cat} onChange={(e) => setCat(e.target.value)}>
            <option value="">Todas las categorías</option>
            {data.categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select>
        </div>
        {v.list.length ? (
          <div className="gm-table-wrap">
            <table className="gm-table">
              <thead>
                <tr>
                  <SortTh k="name" label="Producto" sort={sort} setSort={setSort} />
                  <th>Categoría</th>
                  <SortTh k="price" label="Precio" sort={sort} setSort={setSort} className="r" />
                  <SortTh k="units" label="Unidades" sort={sort} setSort={setSort} className="r" />
                  <SortTh k="revenue" label="Ingresos" sort={sort} setSort={setSort} className="r" />
                  <th className="r">Participación</th>
                  {plan.compare && <th className="r">Cambio</th>}
                  <th>Estado</th>
                  {can("products.edit") && <th><span className="sr-only">Acciones</span></th>}
                </tr>
              </thead>
              <tbody>
                {v.list.map((x) => (
                  <tr key={x.id} style={{ opacity: x.active ? 1 : 0.6 }}>
                    <td>
                      <button type="button" className="gm-row-btn gm-prod" onClick={() => setPerf(x)} title="Ver rendimiento">
                        <Thumb cat={x.categoryId} index={data.categories.findIndex((c) => c.id === x.categoryId)} />
                        <span>{x.name}<small>{x.sku}</small></span>
                      </button>
                    </td>
                    <td className="gm-dim">{data.catNames.get(x.categoryId)}</td>
                    <td className="num">{pesos2(x.price)}</td>
                    <td className="num">{entero(x.st?.units ?? 0)}</td>
                    <td className="num">{pesos(x.st?.revenue ?? 0)}</td>
                    <td className="num gm-dim">{((x.st?.share ?? 0) * 100).toFixed(1)} %</td>
                    {plan.compare && <td className="r"><Delta value={delta(x.st?.revenue ?? 0, x.prev)} /></td>}
                    <td><StatusTag active={x.active} /></td>
                    {can("products.edit") && (
                      <td className="r" style={{ whiteSpace: "nowrap" }}>
                        <button className="gm-btn gm-btn-ghost gm-btn-sm" onClick={() => setEdit(x)}>Editar</button>
                        <button className="gm-btn gm-btn-ghost gm-btn-sm" onClick={() => run(() => setProductActive(x.id, !x.active), x.active ? "Producto desactivado: ya no aparece al registrar ventas." : "Producto activado.")}>{x.active ? "Desactivar" : "Activar"}</button>
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <Empty icon={<IcProducts />} title="Sin productos">Agrega tu catálogo o importa un CSV de ventas: los productos se crean solos.</Empty>
        )}
      </section>
      {perf && <ProductPerf product={data.products.find((x) => x.id === perf.id) ?? perf} onClose={() => setPerf(null)} />}
      {edit && <ProductDrawer product={edit === "new" ? undefined : edit} onClose={() => setEdit(null)} />}
    </>
  );
}
