"use client";
import Link from "next/link";
import { Area, AreaChart, Bar, BarChart, CartesianGrid, Cell, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import type { Analytics } from "@/lib/analytics";

const C = { forest: "#2a6e53", forestLight: "#5ea485", clay: "#c9622b", clayDark: "#a94d22", neutral: "#b9b09a", grid: "#ebe1d0", text: "#5f6d65", dark: "#19392e" };
export const RATING_COLORS = ["#a94d22", "#db8043", "#b9b09a", "#5ea485", "#2a6e53"];
// Dark pill tooltip, like the reference dashboard.
const tip = {
  contentStyle: { borderRadius: 14, border: "none", background: C.dark, color: "#fff", boxShadow: "0 10px 30px -10px rgba(29,42,36,.5)", fontSize: 12, padding: "8px 12px" },
  itemStyle: { color: "#fff" }, labelStyle: { color: "#b9dbc8", marginBottom: 2 },
};
const axis = { stroke: C.text, fontSize: 12, tickLine: false, axisLine: false } as const;

function Empty({ text = "No feedback matches these filters yet." }: { text?: string }) {
  return <div className="flex h-full items-center justify-center rounded-2xl border border-dashed border-sand-300 bg-sand-50 px-4 text-center text-sm text-ink-mute">{text}</div>;
}

export function Panel({ title, subtitle, children, action, height = 280, className = "" }: { title: string; subtitle?: string; children: React.ReactNode; action?: React.ReactNode; height?: number; className?: string }) {
  return (
    <section className={`card p-5 sm:p-6 ${className}`} aria-label={title}>
      <div className="mb-4 flex items-start justify-between gap-3"><div><h3 className="text-[15px] font-semibold">{title}</h3>{subtitle && <p className="mt-0.5 text-xs text-ink-mute">{subtitle}</p>}</div>{action}</div>
      <div style={{ height }}>{children}</div>
    </section>
  );
}

function Legend({ rows, total }: { rows: { name: string; value: number; fill: string }[]; total: number }) {
  return (
    <ul className="mt-3 flex flex-wrap justify-center gap-x-4 gap-y-1.5 text-xs text-ink-soft">
      {rows.map((r) => <li key={r.name} className="flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-full" style={{ background: r.fill }} aria-hidden />{r.name}<span className="font-semibold tabular-nums text-ink">{Math.round((r.value / total) * 100)}%</span></li>)}
    </ul>
  );
}

/** Thick rounded donut with the total in the middle. */
function Donut({ rows, total, centerLabel, thin = false }: { rows: { name: string; value: number; fill: string }[]; total: number; centerLabel: string; thin?: boolean }) {
  return (
    <div className="flex h-full flex-col">
      <div className="relative min-h-0 flex-1">
        <ResponsiveContainer width="100%" height="100%"><PieChart>
          <Pie data={rows} dataKey="value" nameKey="name" innerRadius={thin ? "72%" : "66%"} outerRadius="92%" paddingAngle={rows.length > 1 ? 4 : 0} cornerRadius={10} stroke="none" startAngle={90} endAngle={-270}>{rows.map((r) => <Cell key={r.name} fill={r.fill} />)}</Pie>
          <Tooltip {...tip} formatter={(v, n) => [`${Number(v)} (${Math.round((Number(v) / total) * 100)}%)`, String(n)]} />
        </PieChart></ResponsiveContainer>
        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center"><span className="text-3xl font-semibold tabular-nums">{total}</span><span className="text-xs text-ink-mute">{centerLabel}</span></div>
      </div>
      <Legend rows={rows} total={total} />
    </div>
  );
}

export function RatingPie({ data }: { data: Analytics["distribution"] }) {
  const total = data.reduce((a, b) => a + b.count, 0);
  if (!total) return <Empty />;
  const rows = data.filter((d) => d.count > 0).map((d) => ({ name: `${d.rating} ★`, value: d.count, fill: RATING_COLORS[d.rating - 1] }));
  return <Donut rows={rows} total={total} centerLabel={total === 1 ? "rating" : "ratings"} />;
}

export function SentimentPie({ data }: { data: Analytics["sentiment"] }) {
  const rows = [{ name: "Positive", value: data.positive, fill: C.forest }, { name: "Neutral", value: data.neutral, fill: C.neutral }, { name: "Negative", value: data.negative, fill: C.clayDark }].filter((r) => r.value > 0);
  const total = rows.reduce((a, b) => a + b.value, 0);
  if (!total) return <Empty />;
  return <Donut rows={rows} total={total} centerLabel={total === 1 ? "response" : "responses"} />;
}

export function KindBar({ data }: { data: Analytics["kindCompare"] }) {
  if (!data.some((d) => d.count)) return <Empty />;
  const rows = data.map((d) => ({ name: d.kind === "accommodation" ? "Accommodation" : "Restaurant", avg: d.avg ?? 0, count: d.count }));
  return (
    <ResponsiveContainer width="100%" height="100%"><BarChart data={rows} margin={{ top: 20, right: 8, left: -16, bottom: 0 }}>
      <CartesianGrid stroke={C.grid} strokeDasharray="4 4" vertical={false} /><XAxis dataKey="name" {...axis} /><YAxis domain={[0, 5]} ticks={[0, 1, 2, 3, 4, 5]} {...axis} />
      <Tooltip {...tip} formatter={(v, _n, p) => [`${v} / 5 from ${p.payload.count} response${p.payload.count === 1 ? "" : "s"}`, "Average rating"]} cursor={{ fill: "#f5efe5", radius: 12 }} />
      <Bar dataKey="avg" name="Average rating" radius={[14, 14, 14, 14]} maxBarSize={72} label={{ position: "top", fontSize: 12, fill: C.text }}>
        {rows.map((r) => <Cell key={r.name} fill={r.name === "Accommodation" ? C.forest : C.clay} />)}
      </Bar>
    </BarChart></ResponsiveContainer>
  );
}

export function TrendLine({ data, grain }: { data: Analytics["series"]; grain: string }) {
  const pts = data.filter((d) => d.avg !== null);
  if (pts.length < 2) return <Empty text={`A trend needs at least two ${grain}s with ratings. Check back as more feedback arrives.`} />;
  return (
    <ResponsiveContainer width="100%" height="100%"><AreaChart data={pts} margin={{ top: 8, right: 8, left: -22, bottom: 0 }}>
      <defs><linearGradient id="trendFill" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor={C.forestLight} stopOpacity={0.35} /><stop offset="100%" stopColor={C.forestLight} stopOpacity={0} /></linearGradient></defs>
      <CartesianGrid stroke={C.grid} strokeDasharray="4 4" vertical={false} /><XAxis dataKey="label" {...axis} minTickGap={24} /><YAxis domain={[1, 5]} ticks={[1, 2, 3, 4, 5]} {...axis} />
      <Tooltip {...tip} cursor={{ stroke: C.forest, strokeDasharray: "4 4" }} formatter={(v, _n, p) => [`${v} / 5 (${p.payload.count} response${p.payload.count === 1 ? "" : "s"})`, "Average rating"]} />
      <Area type="monotone" dataKey="avg" name="Average rating" stroke={C.forest} strokeWidth={2.5} fill="url(#trendFill)" dot={false} activeDot={{ r: 6, fill: "#fff", stroke: C.forest, strokeWidth: 3 }} />
    </AreaChart></ResponsiveContainer>
  );
}

export function VolumeBar({ data }: { data: Analytics["series"] }) {
  if (!data.length) return <Empty />;
  return (
    <ResponsiveContainer width="100%" height="100%"><BarChart data={data} margin={{ top: 8, right: 8, left: -16, bottom: 0 }}>
      <CartesianGrid stroke={C.grid} strokeDasharray="4 4" vertical={false} /><XAxis dataKey="label" {...axis} minTickGap={24} /><YAxis allowDecimals={false} {...axis} />
      <Tooltip {...tip} cursor={{ fill: "#f5efe5", radius: 8 }} formatter={(v) => [String(v), "Responses"]} />
      <Bar dataKey="count" name="Responses" fill={C.forestLight} radius={[10, 10, 10, 10]} maxBarSize={32} />
    </BarChart></ResponsiveContainer>
  );
}

export function TopicsBar({ data }: { data: Analytics["topics"] }) {
  if (!data.length) return <Empty text="No topics have been raised yet." />;
  return (
    <ResponsiveContainer width="100%" height="100%"><BarChart data={data} layout="vertical" margin={{ top: 4, right: 28, left: 8, bottom: 0 }}>
      <CartesianGrid stroke={C.grid} strokeDasharray="4 4" horizontal={false} /><XAxis type="number" allowDecimals={false} {...axis} /><YAxis type="category" dataKey="topic" width={120} {...axis} />
      <Tooltip {...tip} cursor={{ fill: "#f5efe5", radius: 8 }} formatter={(v) => [String(v), "Responses mentioning this"]} />
      <Bar dataKey="count" name="Responses" fill={C.clay} radius={[10, 10, 10, 10]} maxBarSize={18} label={{ position: "right", fontSize: 12, fill: C.text }} />
    </BarChart></ResponsiveContainer>
  );
}

/** Day / Week / Month switch, styled as the small pill control from the reference. */
export function GrainTabs({ grain, base }: { grain: string; base: string }) {
  return (
    <div className="inline-flex rounded-full border border-sand-200 bg-white p-0.5 text-xs" role="group" aria-label="Group by">
      {(["day", "week", "month"] as const).map((g) => (
        <Link key={g} href={`${base}${base.includes("?") ? "&" : "?"}grain=${g}`} scroll={false} aria-current={grain === g} className={`rounded-full px-3 py-1.5 font-semibold capitalize transition ${grain === g ? "bg-forest-900 text-white" : "text-ink-mute hover:text-ink"}`}>{g}</Link>
      ))}
    </div>
  );
}