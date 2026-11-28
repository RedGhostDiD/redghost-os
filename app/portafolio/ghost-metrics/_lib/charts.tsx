"use client";

// Recharts wrappers in the brand's chart language: smooth 2 px lines over a
// soft gradient, recessive grid, one y-axis, a crosshair tooltip on every chart.
import { useId } from "react";
import { Area, AreaChart, Bar, BarChart, CartesianGrid, Cell, ComposedChart, Line, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { entero, pesos, SERIE, SERIE_OTROS } from "./data";
import type { ComparePoint, Metric } from "./metrics";

const CUR = "#22D3EE";
const PREV_LINE = "#3E8E9E"; // dashed comparison line: a muted cyan, like the mockup
const GRID = "rgba(241,245,249,0.06)";

const compact = new Intl.NumberFormat("es-MX", { notation: "compact", maximumFractionDigits: 1 });
export const fmtMetric = (m: Metric, v: number) => (m === "revenue" || m === "aov" ? pesos(v) : entero(v));
const axisFmt = (m: Metric) => (v: number) => (m === "revenue" || m === "aov" ? `$${compact.format(v / 100)}` : compact.format(v));

type TipProps = { active?: boolean; payload?: readonly { payload: ComparePoint }[] };

function CompareTip({ active, payload, metric, compare, curLabel, prevLabel }: TipProps & { metric: Metric; compare: boolean; curLabel: string; prevLabel: string }) {
  if (!active || !payload?.length) return null;
  const p = payload[0].payload;
  return (
    <div className="gm-tip">
      <span className="gm-tip-h">{p.label}</span>
      <p><span><i style={{ background: CUR }} />{curLabel}</span><b>{fmtMetric(metric, p.cur)}</b></p>
      {compare && p.prev !== null && <p><span><i style={{ background: PREV_LINE }} />{prevLabel}</span><b>{fmtMetric(metric, p.prev)}</b></p>}
    </div>
  );
}

export function CompareChart({ data, metric, compare, curLabel, prevLabel }: { data: ComparePoint[]; metric: Metric; compare: boolean; curLabel: string; prevLabel: string }) {
  const id = useId().replace(/:/g, "");
  return (
    <div className="gm-chart">
      <ResponsiveContainer width="100%" height="100%">
        <ComposedChart data={data} margin={{ top: 8, right: 8, bottom: 0, left: 0 }}>
          <defs>
            <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor={CUR} stopOpacity={0.32} />
              <stop offset="1" stopColor={CUR} stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid stroke={GRID} vertical={false} />
          <XAxis dataKey="label" tickLine={false} axisLine={false} minTickGap={28} tickMargin={8} />
          <YAxis tickFormatter={axisFmt(metric)} tickLine={false} axisLine={false} width={56} allowDecimals={false} />
          <Tooltip content={(t) => <CompareTip active={t.active} payload={t.payload as unknown as TipProps["payload"]} metric={metric} compare={compare} curLabel={curLabel} prevLabel={prevLabel} />} cursor={{ stroke: "rgba(241,245,249,0.25)", strokeWidth: 1 }} isAnimationActive={false} />
          <Area dataKey="cur" type="monotone" stroke={CUR} strokeWidth={2.2} fill={`url(#${id})`} dot={false} activeDot={{ r: 5, fill: CUR, stroke: "#15191D", strokeWidth: 2 }} animationDuration={700} />
          {compare && <Line dataKey="prev" type="monotone" stroke={PREV_LINE} strokeWidth={1.6} strokeDasharray="5 5" dot={false} activeDot={{ r: 4, fill: PREV_LINE, stroke: "#15191D", strokeWidth: 2 }} isAnimationActive={false} connectNulls />}
        </ComposedChart>
      </ResponsiveContainer>
    </div>
  );
}

/** Mini trend for a KPI card, drawn in the card's own accent color. */
export function Spark({ values, color }: { values: number[]; color: string }) {
  const id = useId().replace(/:/g, "");
  const data = values.map((v, i) => ({ i, v }));
  return (
    <div className="gm-spark" aria-hidden="true">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data} margin={{ top: 2, right: 0, bottom: 0, left: 0 }}>
          <defs>
            <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor={color} stopOpacity={0.35} />
              <stop offset="1" stopColor={color} stopOpacity={0} />
            </linearGradient>
          </defs>
          <YAxis hide domain={["dataMin", "dataMax"]} />
          <Area dataKey="v" type="monotone" stroke={color} strokeWidth={1.6} fill={`url(#${id})`} dot={false} isAnimationActive={false} />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}

export interface StackRow { label: string; [series: string]: number | string }

type StackTipProps = { active?: boolean; payload?: readonly { dataKey: string; value: number; color: string }[]; label?: string };

function StackTip({ active, payload, label, series, metric }: StackTipProps & { series: { id: string; name: string }[]; metric: Metric }) {
  if (!active || !payload?.length) return null;
  const total = payload.reduce((a, p) => a + (p.value || 0), 0);
  return (
    <div className="gm-tip">
      <span className="gm-tip-h">{label}</span>
      {[...payload].reverse().map((p) => (
        <p key={p.dataKey}><span><i style={{ background: p.color }} />{series.find((s) => s.id === p.dataKey)?.name}</span><b>{fmtMetric(metric, p.value)}</b></p>
      ))}
      <p style={{ borderTop: "1px solid rgba(241,245,249,0.1)", paddingTop: 4 }}><span>Total</span><b>{fmtMetric(metric, total)}</b></p>
    </div>
  );
}

/** Stacked bars by period; series in fixed order, "Otros" always last and gray. */
export function StackChart({ data, series, metric }: { data: StackRow[]; series: { id: string; name: string }[]; metric: Metric }) {
  const color = (i: number, id: string) => (id === "otros" ? SERIE_OTROS : SERIE[i % SERIE.length]);
  return (
    <div className="gm-chart">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 8, right: 8, bottom: 0, left: 0 }} barCategoryGap="22%">
          <CartesianGrid stroke={GRID} vertical={false} />
          <XAxis dataKey="label" tickLine={false} axisLine={false} minTickGap={16} tickMargin={8} />
          <YAxis tickFormatter={axisFmt(metric)} tickLine={false} axisLine={false} width={56} allowDecimals={false} />
          <Tooltip content={(t) => <StackTip active={t.active} payload={t.payload as unknown as StackTipProps["payload"]} label={t.label as string} series={series} metric={metric} />} cursor={{ fill: "rgba(241,245,249,0.04)" }} isAnimationActive={false} />
          {series.map((s, i) => (
            <Bar key={s.id} dataKey={s.id} stackId="a" fill={color(i, s.id)} stroke="#15191D" strokeWidth={2}
              radius={i === series.length - 1 ? [4, 4, 0, 0] : 0} isAnimationActive={false} />
          ))}
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

export const seriesColor = (i: number, id: string) => (id === "otros" ? SERIE_OTROS : SERIE[i % SERIE.length]);

type DonutTipProps = { active?: boolean; payload?: readonly { payload: { name: string; value: number; share: number; color: string } }[] };
function DonutTip({ active, payload }: DonutTipProps) {
  if (!active || !payload?.length) return null;
  const p = payload[0].payload;
  return (
    <div className="gm-tip">
      <p><span><i style={{ background: p.color }} />{p.name}</span><b>{pesos(p.value)}</b></p>
      <p><span>Participación</span><b>{(p.share * 100).toFixed(1)} %</b></p>
    </div>
  );
}

/** Share of revenue as a ring; the total sits in the middle. */
export function Donut({ data, total, caption = "Ingresos" }: { data: { id: string; name: string; value: number; share: number; color: string }[]; total: string; caption?: string }) {
  return (
    <div className="gm-donut">
      <ResponsiveContainer width="100%" height="100%">
        <PieChart>
          <Tooltip content={(t) => <DonutTip active={t.active} payload={t.payload as unknown as DonutTipProps["payload"]} />} isAnimationActive={false} />
          <Pie data={data} dataKey="value" nameKey="name" innerRadius="74%" outerRadius="100%" paddingAngle={2} cornerRadius={3} stroke="#15191D" strokeWidth={2} isAnimationActive={false}>
            {data.map((d) => <Cell key={d.id} fill={d.color} />)}
          </Pie>
        </PieChart>
      </ResponsiveContainer>
      <div className="gm-donut-mid" aria-hidden="true"><b>{total}</b><small>{caption}</small></div>
    </div>
  );
}

type CatTipProps = { active?: boolean; payload?: readonly { payload: { name: string; value: number; share: number; d: number | null } }[] };
function CatTip({ active, payload }: CatTipProps) {
  if (!active || !payload?.length) return null;
  const p = payload[0].payload;
  return (
    <div className="gm-tip">
      <span className="gm-tip-h">{p.name}</span>
      <p><span>Ingresos</span><b>{pesos(p.value)}</b></p>
      <p><span>Participación</span><b>{(p.share * 100).toFixed(1)} %</b></p>
      {p.d !== null && <p><span>vs. anterior</span><b>{p.d >= 0 ? "+" : ""}{(p.d * 100).toFixed(1)} %</b></p>}
    </div>
  );
}

/** One gradient column per category; color follows the category, not its rank. */
export function CategoryBars({ data }: { data: { id: string; name: string; value: number; share: number; color: string; d: number | null }[] }) {
  const id = useId().replace(/:/g, "");
  return (
    <div className="gm-chart sm">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 8, right: 8, bottom: 0, left: 0 }} barCategoryGap="34%">
          <defs>
            {data.map((d) => (
              <linearGradient key={d.id} id={`${id}-${d.id.replace(/[^a-z0-9]/gi, "")}`} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0" stopColor={d.color} stopOpacity={1} />
                <stop offset="1" stopColor={d.color} stopOpacity={0.35} />
              </linearGradient>
            ))}
          </defs>
          <CartesianGrid stroke={GRID} vertical={false} />
          <XAxis dataKey="name" tickLine={false} axisLine={false} tickMargin={8} interval={0} tickFormatter={(v: string) => (v.length > 14 ? `${v.slice(0, 13)}…` : v)} />
          <YAxis tickFormatter={axisFmt("revenue")} tickLine={false} axisLine={false} width={56} allowDecimals={false} />
          <Tooltip content={(t) => <CatTip active={t.active} payload={t.payload as unknown as CatTipProps["payload"]} />} cursor={{ fill: "rgba(241,245,249,0.04)" }} isAnimationActive={false} />
          <Bar dataKey="value" radius={[6, 6, 0, 0]} maxBarSize={56} animationDuration={600}>
            {data.map((d) => <Cell key={d.id} fill={`url(#${id}-${d.id.replace(/[^a-z0-9]/gi, "")})`} />)}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
