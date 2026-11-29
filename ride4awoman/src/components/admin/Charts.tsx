"use client";
import Link from "next/link";
import { Bar, BarChart, CartesianGrid, Cell, Legend, Line, LineChart, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import type { Analytics } from "@/lib/analytics";

const C = { forest: "#2a6e53", forestLight: "#5ea485", clay: "#c9622b", clayDark: "#a94d22", neutral: "#a89f8a", grid: "#ebe1d0", text: "#5f6d65" };
const RATING_COLORS = ["#a94d22", "#db8043", "#b9b09a", "#5ea485", "#2a6e53"];
const tip = { contentStyle: { borderRadius: 12, border: "1px solid #ebe1d0", boxShadow: "0 6px 20px -8px rgba(29,42,36,.25)", fontSize: 12 } };
const axis = { stroke: C.text, fontSize: 12, tickLine: false, axisLine: false } as const;

function Empty({ text = "No feedback matches these filters yet." }: { text?: string }) {
  return <div className="flex h-full items-center justify-center rounded-xl border border-dashed border-sand-300 px-4 text-center text-sm text-ink-mute">{text}</div>;
}

export function Panel({ title, subtitle, children, action, height = 280 }: { title: string; subtitle?: string; children: React.ReactNode; action?: React.ReactNode; height?: number }) {
  return (
    <section className="card p-5" aria-label={title}>
      <div className="mb-3 flex items-start justify-between gap-3"><div><h3 className="font-sans text-sm font-semibold">{title}</h3>{subtitle && <p className="text-xs text-ink-mute">{subtitle}</p>}</div>{action}</div>
      <div style={{ height }}>{children}</div>
    </section>
  );
}

export function RatingPie({ data }: { data: Analytics["distribution"] }) {
  const total = data.reduce((a, b) => a + b.count, 0);
  if (!total) return <Empty />;
  const rows = data.map((d) => ({ name: `${d.rating} star${d.rating > 1 ? "s" : ""}`, value: d.count, rating: d.rating })).filter((d) => d.value > 0);
  return (
    <ResponsiveContainer width="100%" height="100%"><PieChart>
      <Pie data={rows} dataKey="value" nameKey="name" innerRadius={55} outerRadius={90} paddingAngle={2} label={({ value }) => value}>{rows.map((r) => <Cell key={r.rating} fill={RATING_COLORS[r.rating - 1]} />)}</Pie>
      <Tooltip {...tip} formatter={(v, n) => [`${Number(v)} (${Math.round((Number(v) / total) * 100)}%)`, String(n)]} /><Legend iconType="circle" wrapperStyle={{ fontSize: 12 }} />
    </PieChart></ResponsiveContainer>
  );
}

export function SentimentPie({ data }: { data: Analytics["sentiment"] }) {
  const rows = [{ name: "Positive", value: data.positive, fill: C.forest }, { name: "Neutral", value: data.neutral, fill: C.neutral }, { name: "Negative", value: data.negative, fill: C.clayDark }].filter((r) => r.value > 0);
  const total = rows.reduce((a, b) => a + b.value, 0);
  if (!total) return <Empty />;
  return (
    <ResponsiveContainer width="100%" height="100%"><PieChart>
      <Pie data={rows} dataKey="value" nameKey="name" innerRadius={55} outerRadius={90} paddingAngle={2} label={({ value }) => value}>{rows.map((r) => <Cell key={r.name} fill={r.fill} />)}</Pie>
      <Tooltip {...tip} formatter={(v, n) => [`${Number(v)} (${Math.round((Number(v) / total) * 100)}%)`, String(n)]} /><Legend iconType="circle" wrapperStyle={{ fontSize: 12 }} />
    </PieChart></ResponsiveContainer>
  );
}

export function KindBar({ data }: { data: Analytics["kindCompare"] }) {
  if (!data.some((d) => d.count)) return <Empty />;
  const rows = data.map((d) => ({ name: d.kind === "accommodation" ? "Accommodation" : "Restaurant", avg: d.avg ?? 0, count: d.count }));
  return (
    <ResponsiveContainer width="100%" height="100%"><BarChart data={rows} margin={{ top: 16, right: 8, left: -16, bottom: 0 }}>
      <CartesianGrid stroke={C.grid} vertical={false} /><XAxis dataKey="name" {...axis} /><YAxis domain={[0, 5]} ticks={[0, 1, 2, 3, 4, 5]} {...axis} />
      <Tooltip {...tip} formatter={(v, _n, p) => [`${v} / 5 from ${p.payload.count} response${p.payload.count === 1 ? "" : "s"}`, "Average rating"]} cursor={{ fill: "#f5efe5" }} />
      <Bar dataKey="avg" name="Average rating" radius={[8, 8, 0, 0]} maxBarSize={80} label={{ position: "top", fontSize: 12, fill: C.text }}>
        {rows.map((r) => <Cell key={r.name} fill={r.name === "Accommodation" ? C.forest : C.clay} />)}
      </Bar>
    </BarChart></ResponsiveContainer>
  );
}

export function TrendLine({ data, grain }: { data: Analytics["series"]; grain: string }) {
  const pts = data.filter((d) => d.avg !== null);
  if (pts.length < 2) return <Empty text={`A trend needs at least two ${grain}s with ratings. Check back as more feedback arrives.`} />;
  return (
    <ResponsiveContainer width="100%" height="100%"><LineChart data={pts} margin={{ top: 8, right: 12, left: -16, bottom: 0 }}>
      <CartesianGrid stroke={C.grid} vertical={false} /><XAxis dataKey="label" {...axis} minTickGap={24} /><YAxis domain={[1, 5]} ticks={[1, 2, 3, 4, 5]} {...axis} />
      <Tooltip {...tip} formatter={(v, _n, p) => [`${v} / 5 (${p.payload.count} response${p.payload.count === 1 ? "" : "s"})`, "Average rating"]} />
      <Line type="monotone" dataKey="avg" name="Average rating" stroke={C.forest} strokeWidth={2.5} dot={{ r: 3, fill: C.forest }} activeDot={{ r: 5 }} />
    </LineChart></ResponsiveContainer>
  );
}

export function VolumeBar({ data }: { data: Analytics["series"] }) {
  if (!data.length) return <Empty />;
  return (
    <ResponsiveContainer width="100%" height="100%"><BarChart data={data} margin={{ top: 8, right: 8, left: -16, bottom: 0 }}>
      <CartesianGrid stroke={C.grid} vertical={false} /><XAxis dataKey="label" {...axis} minTickGap={24} /><YAxis allowDecimals={false} {...axis} />
      <Tooltip {...tip} cursor={{ fill: "#f5efe5" }} formatter={(v) => [String(v), "Responses"]} />
      <Bar dataKey="count" name="Responses" fill={C.forestLight} radius={[6, 6, 0, 0]} maxBarSize={40} />
    </BarChart></ResponsiveContainer>
  );
}

export function TopicsBar({ data }: { data: Analytics["topics"] }) {
  if (!data.length) return <Empty text="No topics have been raised yet." />;
  return (
    <ResponsiveContainer width="100%" height="100%"><BarChart data={data} layout="vertical" margin={{ top: 4, right: 24, left: 8, bottom: 0 }}>
      <CartesianGrid stroke={C.grid} horizontal={false} /><XAxis type="number" allowDecimals={false} {...axis} /><YAxis type="category" dataKey="topic" width={120} {...axis} />
      <Tooltip {...tip} cursor={{ fill: "#f5efe5" }} formatter={(v) => [String(v), "Responses mentioning this"]} />
      <Bar dataKey="count" name="Responses" fill={C.clay} radius={[0, 6, 6, 0]} maxBarSize={22} label={{ position: "right", fontSize: 12, fill: C.text }} />
    </BarChart></ResponsiveContainer>
  );
}

export function GrainTabs({ grain, base }: { grain: string; base: string }) {
  return (
    <div className="inline-flex rounded-lg bg-sand-100 p-0.5 text-xs" role="group" aria-label="Group by">
      {(["day", "week", "month"] as const).map((g) => (
        <Link key={g} href={`${base}${base.includes("?") ? "&" : "?"}grain=${g}`} scroll={false} aria-current={grain === g} className={`rounded-md px-2.5 py-1 font-medium capitalize ${grain === g ? "bg-white shadow-sm text-forest-800" : "text-ink-mute hover:text-ink"}`}>{g}</Link>
      ))}
    </div>
  );
}
