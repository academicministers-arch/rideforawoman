import Link from "next/link";
import { count, gte } from "drizzle-orm";
import { AlertTriangle, CheckCircle2, Clock, Inbox, MessageSquare, Smile, Star, ThumbsDown, Meh, TrendingUp } from "lucide-react";
import { db } from "@/lib/db/client";
import { feedback } from "@/lib/db/schema";
import { getAnalytics, MIN_SAMPLE, parseFilters } from "@/lib/analytics";
import { requireAdmin } from "@/lib/auth";
import { fmtDate, pct } from "@/lib/utils";
import { TOPICS } from "@/lib/forms/types";
import { GrainTabs, KindBar, Panel, RatingPie, SentimentPie, TopicsBar, TrendLine, VolumeBar } from "@/components/admin/Charts";

export const metadata = { title: "Overview" };
type SP = Promise<Record<string, string | string[] | undefined>>;

const bizToday = () => new Date(Date.now() + (Number(process.env.BUSINESS_UTC_OFFSET_HOURS ?? 3) || 0) * 3600_000);
const iso = (d: Date) => d.toISOString().slice(0, 10);
const daysAgo = (n: number) => iso(new Date(bizToday().getTime() - n * 86400_000));

function Stat({ label, value, sub, icon: Icon, tone = "forest", href, low }: { label: string; value: React.ReactNode; sub?: string; icon: React.ElementType; tone?: "forest" | "clay" | "neutral"; href?: string; low?: boolean }) {
  const colors = { forest: "bg-forest-50 text-forest-700", clay: "bg-clay-50 text-clay-700", neutral: "bg-sand-100 text-ink-soft" }[tone];
  const body = (
    <div className="card h-full p-4 transition hover:shadow-md">
      <div className="flex items-center justify-between"><p className="text-xs font-medium text-ink-mute">{label}</p><span className={`rounded-lg p-1.5 ${colors}`}><Icon className="h-4 w-4" aria-hidden /></span></div>
      <p className="mt-2 text-2xl font-semibold tabular-nums">{value}</p>
      <p className="mt-0.5 min-h-4 text-xs text-ink-mute">{sub}{low && <span className="ml-1 rounded bg-sand-100 px-1.5 py-0.5 font-medium text-ink-soft">early data</span>}</p>
    </div>
  );
  return href ? <Link href={href} className="block h-full">{body}</Link> : body;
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
    return <Link key={label} href={`/admin${p.toString() ? `?${p}` : ""}`} aria-current={on} className={`rounded-lg px-3 py-1.5 text-xs font-medium ${on ? "bg-forest-700 text-white" : "bg-white text-ink-soft ring-1 ring-sand-300 hover:bg-sand-100"}`}>{label}</Link>;
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div><h1 className="text-2xl">Overview</h1><p className="text-sm text-ink-mute">Live figures from your feedback database.</p></div>
        <Link href="/admin/feedback" className="btn-outline btn-sm">All feedback</Link>
      </div>

      <form method="get" className="card flex flex-wrap items-end gap-3 p-4" aria-label="Filters">
        <div className="flex flex-wrap gap-1.5" role="group" aria-label="Quick ranges">{preset("7 days", daysAgo(6))}{preset("30 days", daysAgo(29))}{preset("90 days", daysAgo(89))}{preset("All time")}</div>
        <div><label htmlFor="from" className="label !mb-1 text-xs">From</label><input id="from" name="from" type="date" defaultValue={f.from} className="field !py-1.5" /></div>
        <div><label htmlFor="to" className="label !mb-1 text-xs">To</label><input id="to" name="to" type="date" defaultValue={f.to} className="field !py-1.5" /></div>
        <div><label htmlFor="kind" className="label !mb-1 text-xs">Service</label><select id="kind" name="kind" defaultValue={f.kind ?? ""} className="field !py-1.5"><option value="">All</option><option value="accommodation">Accommodation</option><option value="restaurant">Restaurant</option></select></div>
        <div><label htmlFor="topic" className="label !mb-1 text-xs">Topic</label><select id="topic" name="topic" defaultValue={f.topic ?? ""} className="field !py-1.5"><option value="">All topics</option>{TOPICS.map((t) => <option key={t}>{t}</option>)}</select></div>
        <input type="hidden" name="grain" value={f.grain} />
        <button className="btn-primary btn-sm">Apply</button>
        {(f.from || f.to || f.kind || f.topic) && <Link href="/admin" className="btn-outline btn-sm">Clear</Link>}
      </form>

      {a.total === 0 ? (
        <div className="card flex flex-col items-center p-12 text-center">
          <Inbox className="h-10 w-10 text-sand-300" aria-hidden />
          <h2 className="mt-3 text-lg">No feedback to show yet</h2>
          <p className="mt-1 max-w-md text-sm text-ink-soft">{qs ? "Nothing matches these filters. Try widening the date range." : "When guests submit the accommodation or restaurant form, their responses and the charts will appear here."}</p>
        </div>
      ) : low && (
        <p className="flex items-start gap-2 rounded-xl bg-sand-100 px-4 py-3 text-sm text-ink-soft"><AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-clay-600" aria-hidden />Only {a.total} response{a.total === 1 ? "" : "s"} match these filters. Percentages and averages from so few responses can be misleading, so treat them as early indications.</p>
      )}

      <section aria-label="Key figures" className="grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-5">
        <Stat label="Total submissions" value={a.total} sub="in selected range" icon={MessageSquare} />
        <Stat label="Overall satisfaction" value={a.avg ?? "—"} sub={a.avg !== null ? `out of 5 · ${a.rated} rated` : "no ratings yet"} icon={Star} low={a.avg !== null && lowRated} />
        <Stat label="Accommodation rating" value={a.avgAccommodation ?? "—"} sub={`${a.nAccommodation} response${a.nAccommodation === 1 ? "" : "s"}`} icon={Star} low={a.nAccommodation > 0 && a.nAccommodation < MIN_SAMPLE} />
        <Stat label="Restaurant rating" value={a.avgRestaurant ?? "—"} sub={`${a.nRestaurant} response${a.nRestaurant === 1 ? "" : "s"}`} icon={Star} tone="clay" low={a.nRestaurant > 0 && a.nRestaurant < MIN_SAMPLE} />
        <Stat label="Last 7 days" value={week} sub="new submissions" icon={TrendingUp} tone="neutral" />
        <Stat label="Positive" value={a.rated ? `${pct(a.sentiment.positive, a.rated)}%` : "—"} sub={`${a.sentiment.positive} response${a.sentiment.positive === 1 ? "" : "s"} (4–5 ★)`} icon={Smile} low={a.rated > 0 && lowRated} />
        <Stat label="Neutral" value={a.rated ? `${pct(a.sentiment.neutral, a.rated)}%` : "—"} sub={`${a.sentiment.neutral} response${a.sentiment.neutral === 1 ? "" : "s"} (3–3.9 ★)`} icon={Meh} tone="neutral" low={a.rated > 0 && lowRated} />
        <Stat label="Negative" value={a.rated ? `${pct(a.sentiment.negative, a.rated)}%` : "—"} sub={`${a.sentiment.negative} response${a.sentiment.negative === 1 ? "" : "s"} (below 3 ★)`} icon={ThumbsDown} tone="clay" low={a.rated > 0 && lowRated} />
        <Stat label="Unreviewed" value={a.unreviewed} sub="all time · needs a look" icon={Clock} tone={a.unreviewed ? "clay" : "neutral"} href="/admin/feedback?status=unreviewed" />
        <Stat label="Unresolved issues" value={a.openIssues} sub="all time · follow-up open" icon={a.openIssues ? AlertTriangle : CheckCircle2} tone={a.openIssues ? "clay" : "forest"} href="/admin/feedback?status=open" />
      </section>

      <div className="grid gap-4 lg:grid-cols-2">
        <Panel title="Satisfaction ratings" subtitle="Share of responses by overall rating"><RatingPie data={a.distribution} /></Panel>
        <Panel title="Positive, neutral and negative" subtitle="Based on each response's overall rating"><SentimentPie data={a.sentiment} /></Panel>
        <Panel title="Accommodation vs restaurant" subtitle="Average overall rating (out of 5)"><KindBar data={a.kindCompare} /></Panel>
        <Panel title="Most raised topics" subtitle="Topics guests wrote about or rated 2 stars or lower"><TopicsBar data={a.topics} /></Panel>
        <Panel title="Satisfaction trend" subtitle={`Average rating per ${a.grain}`} action={<GrainTabs grain={a.grain} base={base} />}><TrendLine data={a.series} grain={a.grain} /></Panel>
        <Panel title="Feedback volume" subtitle={`Responses per ${a.grain}`} action={<GrainTabs grain={a.grain} base={base} />}><VolumeBar data={a.series} /></Panel>
      </div>

      <section className="card" aria-label="Recent submissions">
        <div className="flex items-center justify-between border-b border-sand-200 px-5 py-3"><h2 className="font-sans text-sm font-semibold">Recent submissions</h2><Link href="/admin/feedback" className="text-xs font-medium text-forest-700 hover:underline">View all</Link></div>
        {a.recent.length === 0 ? <p className="p-6 text-sm text-ink-mute">No submissions yet.</p> : (
          <ul className="divide-y divide-sand-200">
            {a.recent.map((r) => (
              <li key={r.id}><Link href={`/admin/feedback/${r.id}`} className="flex flex-wrap items-center gap-x-4 gap-y-1 px-5 py-3 text-sm hover:bg-sand-50">
                <span className="font-mono text-xs text-ink-mute">{r.ref}</span>
                <span className="font-medium">{r.name ?? "Anonymous"}</span>
                <span className="capitalize text-ink-mute">{r.kind}</span>
                <span className="tabular-nums">{r.overall !== null ? `${r.overall.toFixed(1)} ★` : "—"}</span>
                {r.reviewed === "unreviewed" && <span className="rounded-full bg-clay-50 px-2 py-0.5 text-xs font-medium text-clay-800">Unreviewed</span>}
                {r.resolution === "open" && <span className="rounded-full bg-sand-100 px-2 py-0.5 text-xs font-medium text-ink-soft">Follow-up open</span>}
                <span className="ml-auto text-xs text-ink-mute">{fmtDate(r.created)}</span>
              </Link></li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
