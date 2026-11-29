import Link from "next/link";
import { count, gte } from "drizzle-orm";
import { AlertTriangle, ArrowUpRight, Clock, Inbox, MessageSquare, Star } from "lucide-react";
import { db } from "@/lib/db/client";
import { feedback } from "@/lib/db/schema";
import { getAnalytics, MIN_SAMPLE, parseFilters } from "@/lib/analytics";
import { requireAdmin } from "@/lib/auth";
import { fmtDate, pct } from "@/lib/utils";
import { TOPICS } from "@/lib/forms/types";
import { GrainTabs, KindBar, Panel, RatingPie, TopicsBar, TrendLine, VolumeBar } from "@/components/admin/Charts";
import { Chip, PageHeader } from "@/components/admin/ui";

export const metadata = { title: "Overview" };
type SP = Promise<Record<string, string | string[] | undefined>>;

const bizToday = () => new Date(Date.now() + (Number(process.env.BUSINESS_UTC_OFFSET_HOURS ?? 3) || 0) * 3600_000);
const iso = (d: Date) => d.toISOString().slice(0, 10);
const daysAgo = (n: number) => iso(new Date(bizToday().getTime() - n * 86400_000));

/** Big headline card: coloured icon badge, label, arrow link, large number and a footer chip. */
function Stat({ label, value, unit, sub, icon: Icon, badge, href, chips }: { label: string; value: React.ReactNode; unit?: string; sub?: string; icon: React.ElementType; badge: string; href: string; chips?: React.ReactNode }) {
  return (
    <div className="card flex flex-col p-5 sm:p-6">
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-3">
          <span className={`inline-flex h-11 w-11 items-center justify-center rounded-full text-white ${badge}`}><Icon className="h-5 w-5" aria-hidden /></span>
          <p className="text-sm font-semibold leading-tight text-ink-soft">{label}</p>
        </div>
        <Link href={href} aria-label={`Open ${label}`} className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-sand-200 text-ink-soft transition hover:bg-forest-900 hover:text-white"><ArrowUpRight className="h-4 w-4" aria-hidden /></Link>
      </div>
      <p className="mt-5 text-4xl font-semibold tabular-nums tracking-tight">{value}{unit && <span className="ml-1 text-base font-medium text-ink-mute">{unit}</span>}</p>
      <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
        <p className="text-xs text-ink-mute">{sub}</p>
        <div className="flex flex-wrap items-center gap-1.5">{chips}</div>
      </div>
    </div>
  );
}

/** Thin labelled progress bar used under the donut. */
function Meter({ label, value, max = 5, display, color, note }: { label: string; value: number | null; max?: number; display: string; color: string; note?: string }) {
  const w = value === null ? 0 : Math.max(3, Math.min(100, (value / max) * 100));
  return (
    <div>
      <div className="mb-1 flex items-center justify-between text-xs"><span className="font-medium text-ink-soft">{label}{note && <span className="ml-1.5 font-normal text-ink-mute">{note}</span>}</span><span className="font-semibold tabular-nums">{display}</span></div>
      <div className="h-1.5 overflow-hidden rounded-full bg-sand-100" role="meter" aria-label={label} aria-valuenow={value ?? 0} aria-valuemin={0} aria-valuemax={max}><div className={`h-full rounded-full ${color}`} style={{ width: `${w}%` }} /></div>
    </div>
  );
}

/** Three overlapping rounded blocks sized by share, with a legend, like the "Task Progress" card. */
function SentimentBlocks({ positive, neutral, negative, rated }: { positive: number; neutral: number; negative: number; rated: number }) {
  const rows = [
    { name: "Positive", n: positive, bar: "bg-forest-500", dot: "bg-forest-500", text: "text-white" },
    { name: "Neutral", n: neutral, bar: "bg-sand-300", dot: "bg-sand-300", text: "text-ink" },
    { name: "Negative", n: negative, bar: "bg-clay-400", dot: "bg-clay-400", text: "text-white" },
  ];
  if (!rated) return <div className="flex h-full items-center justify-center rounded-2xl border border-dashed border-sand-300 bg-sand-50 px-4 text-center text-sm text-ink-mute">Ratings will show here once guests start rating.</div>;
  return (
    <div className="flex h-full flex-col">
      <div className="flex items-start justify-between gap-3">
        <div><p className="text-5xl font-semibold tabular-nums tracking-tight">{pct(positive, rated)}%</p><p className="mt-1 text-xs text-ink-mute">Positive responses (4–5 ★)</p></div>
        <ul className="space-y-1.5 text-xs">{rows.map((r) => <li key={r.name} className="flex items-center justify-end gap-2"><span className="font-semibold tabular-nums">{pct(r.n, rated)}%</span><span className="w-14 text-ink-mute">{r.name}</span><span className={`h-2.5 w-2.5 rounded-full ${r.dot}`} aria-hidden /></li>)}</ul>
      </div>
      <div className="mt-5 flex min-h-0 flex-1 items-end" role="img" aria-label={`${pct(positive, rated)}% positive, ${pct(neutral, rated)}% neutral, ${pct(negative, rated)}% negative`}>
        {rows.map((r, i) => (
          <div key={r.name} className={`relative flex items-start rounded-3xl px-3 py-2 text-xs font-semibold shadow-sm ${r.bar} ${r.text} ${i > 0 ? "-ml-5" : ""}`}
            style={{ height: `${Math.max(28, pct(r.n, rated))}%`, width: "42%", zIndex: 3 - i, opacity: 0.95 }}>{pct(r.n, rated)}%</div>
        ))}
      </div>
    </div>
  );
}

export default async function Overview({ searchParams }: { searchParams: SP }) {
  await requireAdmin();
  const sp = await searchParams;
  const f = parseFilters(sp);
  const [a, [{ week }]] = await Promise.all([
    getAnalytics(f),
    db.select({ week: count() }).from(feedback).where(gte(feedback.createdAt, new Date(Date.now() - 7 * 86400_000))),
  ]);
  const qs = new URLSearchParams(Object.entries({ from: f.from, to: f.to, kind: f.kind, topic: f.topic }).filter(([, v]) => v) as [string, string][]).toString();
  const base = `/admin${qs ? `?${qs}` : ""}`;
  const low = a.total < MIN_SAMPLE;
  const lowRated = a.rated < MIN_SAMPLE;
  const preset = (label: string, from?: string) => {
    const p = new URLSearchParams(); if (from) { p.set("from", from); p.set("to", iso(bizToday())); } if (f.kind) p.set("kind", f.kind); if (f.topic) p.set("topic", f.topic);
    const on = from ? f.from === from : !f.from && !f.to;
    return <Link key={label} href={`/admin${p.toString() ? `?${p}` : ""}`} aria-current={on} className={`inline-flex h-9 items-center rounded-full px-4 text-xs font-semibold transition ${on ? "bg-forest-900 text-white" : "border border-sand-200 bg-white text-ink-soft hover:bg-sand-100"}`}>{label}</Link>;
  };
  const early = <Chip>early data</Chip>;

  return (
    <div className="space-y-5">
      <PageHeader title="Feedback Overview" subtitle="Live figures from your feedback database."
        action={<Link href="/admin/feedback" className="btn-primary"><MessageSquare className="h-4 w-4" aria-hidden /> All feedback</Link>} />

      <form method="get" className="card flex flex-wrap items-end gap-x-4 gap-y-3 p-4 sm:px-5" aria-label="Filters">
        <div className="flex flex-wrap gap-1.5" role="group" aria-label="Quick ranges">{preset("7 days", daysAgo(6))}{preset("30 days", daysAgo(29))}{preset("90 days", daysAgo(89))}{preset("All time")}</div>
        <div><label htmlFor="from" className="label !mb-1 text-xs">From</label><input id="from" name="from" type="date" defaultValue={f.from} className="field !py-1.5" /></div>
        <div><label htmlFor="to" className="label !mb-1 text-xs">To</label><input id="to" name="to" type="date" defaultValue={f.to} className="field !py-1.5" /></div>
        <div><label htmlFor="kind" className="label !mb-1 text-xs">Service</label><select id="kind" name="kind" defaultValue={f.kind ?? ""} className="field !py-1.5"><option value="">All</option><option value="accommodation">Accommodation</option><option value="restaurant">Restaurant</option></select></div>
        <div><label htmlFor="topic" className="label !mb-1 text-xs">Topic</label><select id="topic" name="topic" defaultValue={f.topic ?? ""} className="field !py-1.5"><option value="">All topics</option>{TOPICS.map((t) => <option key={t}>{t}</option>)}</select></div>
        <input type="hidden" name="grain" value={f.grain} />
        <div className="flex gap-2"><button className="btn-primary btn-sm">Apply</button>{(f.from || f.to || f.kind || f.topic) && <Link href="/admin" className="btn-outline btn-sm">Clear</Link>}</div>
      </form>

      {a.total === 0 ? (
        <div className="card flex flex-col items-center p-12 text-center">
          <span className="inline-flex h-14 w-14 items-center justify-center rounded-full bg-sand-100"><Inbox className="h-7 w-7 text-ink-mute" aria-hidden /></span>
          <h2 className="mt-4 text-lg font-semibold">No feedback to show yet</h2>
          <p className="mt-1 max-w-md text-sm text-ink-soft">{qs ? "Nothing matches these filters. Try widening the date range." : "When guests submit the accommodation or restaurant form, their responses and the charts will appear here."}</p>
        </div>
      ) : low && (
        <p className="flex items-start gap-2 rounded-2xl bg-clay-50 px-4 py-3 text-sm text-clay-900 ring-1 ring-clay-100"><AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-clay-600" aria-hidden />Only {a.total} response{a.total === 1 ? "" : "s"} match these filters. Percentages and averages from so few responses can be misleading, so treat them as early indications.</p>
      )}

      <section aria-label="Key figures" className="grid gap-4 md:grid-cols-3">
        <Stat label="Total submissions" value={a.total} sub="in selected range" icon={MessageSquare} badge="bg-forest-500" href="/admin/feedback"
          chips={<Chip tone="neutral">Last 7 days · {week}</Chip>} />
        <Stat label="Overall satisfaction" value={a.avg ?? "—"} unit={a.avg !== null ? "/ 5" : undefined} sub={a.avg !== null ? `${a.rated} rated response${a.rated === 1 ? "" : "s"}` : "no ratings yet"} icon={Star} badge="bg-clay-500" href="/admin/feedback"
          chips={a.avg !== null && lowRated ? early : undefined} />
        <Stat label="Needs your attention" value={a.unreviewed} unit="unreviewed" sub="all time" icon={Clock} badge="bg-forest-900" href="/admin/feedback?status=unreviewed"
          chips={<Link href="/admin/feedback?status=open" className="rounded-full"><Chip tone={a.openIssues ? "clay" : "forest"}>{a.openIssues ? `${a.openIssues} open follow-up${a.openIssues === 1 ? "" : "s"}` : "No open follow-ups"}</Chip></Link>} />
      </section>

      <div className="grid gap-4 lg:grid-cols-3">
        <Panel title="Sentiment" subtitle="Based on each response's overall rating" height={280}>
          <SentimentBlocks positive={a.sentiment.positive} neutral={a.sentiment.neutral} negative={a.sentiment.negative} rated={a.rated} />
        </Panel>

        <section className="card flex flex-col p-5 sm:p-6" aria-label="Satisfaction ratings">
          <div className="mb-4"><h3 className="text-[15px] font-semibold">Satisfaction ratings</h3><p className="mt-0.5 text-xs text-ink-mute">Share of responses by overall rating</p></div>
          <div className="h-[212px]"><RatingPie data={a.distribution} /></div>
          <div className="mt-4 space-y-3">
            <Meter label="Accommodation" note={`${a.nAccommodation} response${a.nAccommodation === 1 ? "" : "s"}`} value={a.avgAccommodation} display={a.avgAccommodation !== null ? `${a.avgAccommodation} / 5` : "—"} color="bg-forest-500" />
            <Meter label="Restaurant" note={`${a.nRestaurant} response${a.nRestaurant === 1 ? "" : "s"}`} value={a.avgRestaurant} display={a.avgRestaurant !== null ? `${a.avgRestaurant} / 5` : "—"} color="bg-clay-500" />
          </div>
        </section>

        <section className="card flex flex-col p-5 sm:p-6" aria-label="Satisfaction trend">
          <div className="mb-4 flex items-start justify-between gap-3"><div><h3 className="text-[15px] font-semibold">Satisfaction trend</h3><p className="mt-0.5 text-xs text-ink-mute">Average rating per {a.grain}</p></div><GrainTabs grain={a.grain} base={base} /></div>
          <div className="h-[212px]"><TrendLine data={a.series} grain={a.grain} /></div>
          <dl className="mt-4 grid grid-cols-2 gap-4 border-t border-sand-200 pt-4">
            <div><dt className="text-xs text-ink-mute">Responses in range</dt><dd className="mt-0.5 text-xl font-semibold tabular-nums">{a.total}</dd></div>
            <div><dt className="text-xs text-ink-mute">Average rating</dt><dd className="mt-0.5 text-xl font-semibold tabular-nums">{a.avg ?? "—"}{a.avg !== null && <span className="text-sm font-medium text-ink-mute"> / 5</span>}</dd></div>
          </dl>
        </section>
      </div>

      <div className="grid gap-4 lg:grid-cols-2 xl:grid-cols-3">
        <Panel title="Accommodation vs restaurant" subtitle="Average overall rating (out of 5)"><KindBar data={a.kindCompare} /></Panel>
        <Panel title="Most raised topics" subtitle="Topics guests wrote about or rated 2 stars or lower"><TopicsBar data={a.topics} /></Panel>
        <Panel title="Feedback volume" subtitle={`Responses per ${a.grain}`} action={<GrainTabs grain={a.grain} base={base} />} className="lg:col-span-2 xl:col-span-1"><VolumeBar data={a.series} /></Panel>
      </div>

      <section className="card overflow-hidden" aria-label="Recent submissions">
        <div className="flex items-center justify-between px-5 py-4 sm:px-6"><h2 className="text-[15px] font-semibold">Recent submissions</h2><Link href="/admin/feedback" className="inline-flex h-9 items-center gap-1 rounded-full border border-sand-200 px-3.5 text-xs font-semibold text-ink-soft hover:bg-sand-100">View all <ArrowUpRight className="h-3.5 w-3.5" aria-hidden /></Link></div>
        {a.recent.length === 0 ? <p className="px-6 pb-6 text-sm text-ink-mute">No submissions yet.</p> : (
          <ul className="divide-y divide-sand-200 border-t border-sand-200">
            {a.recent.map((r) => (
              <li key={r.id}><Link href={`/admin/feedback/${r.id}`} className="flex flex-wrap items-center gap-x-4 gap-y-1.5 px-5 py-3.5 text-sm transition hover:bg-sand-50 sm:px-6">
                <span className="font-mono text-xs font-semibold text-forest-700">{r.ref}</span>
                <span className="font-medium">{r.name ?? "Anonymous"}</span>
                <span className="capitalize text-ink-mute">{r.kind}</span>
                <span className="tabular-nums">{r.overall !== null ? `${r.overall.toFixed(1)} ★` : "—"}</span>
                {r.reviewed === "unreviewed" && <Chip tone="clay">Unreviewed</Chip>}
                {r.resolution === "open" && <Chip>Follow-up open</Chip>}
                <span className="ml-auto text-xs text-ink-mute">{fmtDate(r.created)}</span>
              </Link></li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}