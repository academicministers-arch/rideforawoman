import Link from "next/link";
import { desc, count } from "drizzle-orm";
import { Download, Inbox, Search } from "lucide-react";
import { db } from "@/lib/db/client";
import { feedback } from "@/lib/db/schema";
import { requireAdmin } from "@/lib/auth";
import { feedbackConditions, PAGE_SIZE, type ListParams } from "@/lib/feedback-query";
import { TOPICS } from "@/lib/forms/types";
import { fmtDate } from "@/lib/utils";
import { Chip, PageHeader } from "@/components/admin/ui";

export const metadata = { title: "Feedback" };
type SP = Promise<Record<string, string | string[] | undefined>>;

export default async function FeedbackList({ searchParams }: { searchParams: SP }) {
  const me = await requireAdmin();
  const raw = await searchParams;
  const one = (k: string) => (Array.isArray(raw[k]) ? raw[k]![0] : (raw[k] as string | undefined)) || undefined;
  const p: ListParams = { q: one("q"), kind: one("kind"), rating: one("rating"), from: one("from"), to: one("to"), topic: one("topic"), status: one("status") };
  const page = Math.max(1, Number(one("page")) || 1);
  const where = feedbackConditions(p, me.canSeeContact);
  const [[{ n }], rows] = await Promise.all([
    db.select({ n: count() }).from(feedback).where(where),
    db.select().from(feedback).where(where).orderBy(desc(feedback.createdAt)).limit(PAGE_SIZE).offset((page - 1) * PAGE_SIZE),
  ]);
  const pages = Math.max(1, Math.ceil(n / PAGE_SIZE));
  const qs = (extra: Record<string, string | number>) => { const u = new URLSearchParams(); for (const [k, v] of Object.entries({ ...p, ...extra })) if (v) u.set(k, String(v)); return u.toString(); };
  const active = Object.values(p).some(Boolean);

  return (
    <div className="space-y-5">
      <PageHeader title="Feedback" subtitle={`${n} response${n === 1 ? "" : "s"}${active ? " match your filters" : " in total"}`}
        action={me.canWrite ? <a href={`/api/admin/export?${qs({})}`} className="btn-primary"><Download className="h-4 w-4" aria-hidden /> Export CSV</a> : undefined} />

      <form method="get" className="card grid gap-3 p-4 sm:grid-cols-2 sm:p-5 lg:grid-cols-4" aria-label="Filter feedback">
        <div className="sm:col-span-2"><label htmlFor="q" className="label !mb-1 text-xs">Search {me.canSeeContact ? "name, phone, email or reference" : "name or reference"}</label>
          <div className="relative"><Search className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-ink-mute" aria-hidden /><input id="q" name="q" defaultValue={p.q} className="field !pl-9" /></div></div>
        <Sel id="kind" label="Service" v={p.kind} opts={[["accommodation", "Accommodation"], ["restaurant", "Restaurant"]]} all="All services" />
        <Sel id="rating" label="Rating" v={p.rating} opts={[["5", "5 stars"], ["4", "4 stars"], ["3", "3 stars"], ["2", "2 stars"], ["1", "1 star"]]} all="Any rating" />
        <div><label htmlFor="from" className="label !mb-1 text-xs">From</label><input id="from" name="from" type="date" defaultValue={p.from} className="field" /></div>
        <div><label htmlFor="to" className="label !mb-1 text-xs">To</label><input id="to" name="to" type="date" defaultValue={p.to} className="field" /></div>
        <Sel id="topic" label="Topic" v={p.topic} opts={TOPICS.map((t) => [t, t])} all="All topics" />
        <Sel id="status" label="Status" v={p.status} opts={[["unreviewed", "Unreviewed"], ["reviewed", "Reviewed"], ["open", "Follow-up open"], ["resolved", "Resolved"], ["low", "Low rated (below 3)"], ["anonymous", "Anonymous"]]} all="Any status" />
        <div className="flex items-end gap-2 sm:col-span-2 lg:col-span-4"><button className="btn-primary btn-sm">Apply filters</button>{active && <Link href="/admin/feedback" className="btn-outline btn-sm">Clear</Link>}</div>
      </form>

      {rows.length === 0 ? (
        <div className="card flex flex-col items-center p-12 text-center"><span className="inline-flex h-14 w-14 items-center justify-center rounded-full bg-sand-100"><Inbox className="h-7 w-7 text-ink-mute" aria-hidden /></span><h2 className="mt-4 text-lg font-semibold">{active ? "No feedback matches these filters" : "No feedback yet"}</h2><p className="mt-1 text-sm text-ink-soft">{active ? "Try removing a filter." : "Responses will appear here as guests submit the forms."}</p></div>
      ) : (
        <div className="card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[44rem] text-left text-sm">
              <caption className="sr-only">Feedback submissions</caption>
              <thead className="border-b border-sand-200 bg-sand-50 text-xs uppercase tracking-wide text-ink-mute"><tr><th className="px-4 py-3 font-semibold">Reference</th><th className="px-4 py-3 font-semibold">Submitted</th><th className="px-4 py-3 font-semibold">Guest</th><th className="px-4 py-3 font-semibold">Service</th><th className="px-4 py-3 font-semibold">Rating</th><th className="px-4 py-3 font-semibold">Status</th></tr></thead>
              <tbody className="divide-y divide-sand-200">
                {rows.map((r) => (
                  <tr key={r.id} className="transition hover:bg-sand-50">
                    <td className="px-4 py-3"><Link href={`/admin/feedback/${r.id}`} className="font-mono text-xs font-semibold text-forest-700 hover:underline">{r.ref}</Link></td>
                    <td className="whitespace-nowrap px-4 py-3 text-ink-soft">{fmtDate(r.createdAt)}</td>
                    <td className="px-4 py-3">{r.name ?? <span className="text-ink-mute">Anonymous</span>}</td>
                    <td className="px-4 py-3 capitalize">{r.kind}</td>
                    <td className="px-4 py-3 tabular-nums">{r.overallRating !== null ? <span className={r.overallRating < 3 ? "font-semibold text-clay-700" : ""}>{r.overallRating.toFixed(1)} ★</span> : "—"}</td>
                    <td className="px-4 py-3"><div className="flex flex-wrap gap-1.5">
                      {r.reviewStatus === "unreviewed" ? <Chip tone="clay">Unreviewed</Chip> : <Chip>Reviewed</Chip>}
                      {r.resolution === "open" && <Chip tone="clay">Follow-up open</Chip>}{r.resolution === "resolved" && <Chip tone="forest">Resolved</Chip>}
                    </div></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <nav className="flex items-center justify-between border-t border-sand-200 px-5 py-3.5 text-sm" aria-label="Pagination">
            <span className="text-ink-mute">Page {page} of {pages}</span>
            <div className="flex gap-2">
              {page > 1 ? <Link href={`/admin/feedback?${qs({ page: page - 1 })}`} className="btn-outline btn-sm">Previous</Link> : <span className="btn-outline btn-sm opacity-40">Previous</span>}
              {page < pages ? <Link href={`/admin/feedback?${qs({ page: page + 1 })}`} className="btn-outline btn-sm">Next</Link> : <span className="btn-outline btn-sm opacity-40">Next</span>}
            </div>
          </nav>
        </div>
      )}
    </div>
  );
}

function Sel({ id, label, v, opts, all }: { id: string; label: string; v?: string; opts: (readonly [string, string])[]; all: string }) {
  return <div><label htmlFor={id} className="label !mb-1 text-xs">{label}</label><select id={id} name={id} defaultValue={v ?? ""} className="field"><option value="">{all}</option>{opts.map(([val, text]) => <option key={val} value={val}>{text}</option>)}</select></div>;
}