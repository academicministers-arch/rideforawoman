import { Download, ExternalLink, ShieldAlert } from "lucide-react";
import { requireAdmin } from "@/lib/auth";
import { listReportLinks } from "@/lib/report/links";
import { fmtDate } from "@/lib/utils";
import { ConfirmAction } from "@/components/admin/ui";
import { CopyLink } from "./CopyLink";
import { ReportForm } from "./ReportForm";
import { revokeReport } from "./actions";

export const metadata = { title: "Reports" };

export default async function Reports() {
  const me = await requireAdmin();
  const links = await listReportLinks();
  const now = Date.now();
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl">Meeting reports</h1>
        <p className="text-sm text-ink-mute">Create a professional PDF with every graph, score, summary and guest comment. Share the link on WhatsApp or email so everyone can read it on their own phone, with no projector needed.</p>
      </div>
      <section className="card p-5" aria-label="Create a report">
        <h2 className="font-sans text-sm font-semibold">Create a report</h2>
        <ReportForm canWrite={me.canWrite} />
      </section>
      <section aria-label="Shared links" className="space-y-3">
        <h2 className="font-sans text-sm font-semibold">Reports and links</h2>
        <p className="flex items-start gap-2 rounded-lg bg-clay-50 px-3 py-2 text-xs text-clay-800"><ShieldAlert className="mt-0.5 h-4 w-4 shrink-0" /> Anyone who has a link can open that report without signing in, until it expires or you switch it off. Only share links with people who should see the feedback. Guest comments are quoted as written, so read them before sharing.</p>
        {links.length === 0 && <div className="card p-10 text-center text-sm text-ink-mute">No reports yet.</div>}
        {links.map((l) => {
          const state = l.revokedAt ? "off" : l.expiresAt.getTime() < now ? "expired" : "live";
          const path = `/r/${l.token}`;
          return (
            <article key={l.id} className="card flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="min-w-0">
                <p className="truncate font-semibold">{l.title}</p>
                <p className="text-xs text-ink-mute">{l.periodLabel}</p>
                <p className="mt-1 text-xs text-ink-mute">
                  Created {fmtDate(l.createdAt)}{l.createdByName ? ` by ${l.createdByName}` : ""} · opened {l.openCount} time{l.openCount === 1 ? "" : "s"}
                  {state === "live" && <> · <span className="font-medium text-forest-700">expires {fmtDate(l.expiresAt, false)}</span></>}
                  {state === "expired" && <> · <span className="font-medium text-clay-700">expired {fmtDate(l.expiresAt, false)}</span></>}
                  {state === "off" && <> · <span className="font-medium text-red-700">switched off</span></>}
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                {state === "live" && <>
                  <CopyLink path={path} title={l.title} />
                  <a href={path} target="_blank" rel="noopener noreferrer" className="btn-outline btn-sm"><ExternalLink className="h-3.5 w-3.5" /> Open</a>
                  <a href={`${path}?download=1`} className="btn-outline btn-sm"><Download className="h-3.5 w-3.5" /> Download</a>
                  {me.canWrite && <ConfirmAction action={revokeReport} fields={{ id: l.id }} label="Switch off" title="Switch off this link?" description="People who have the link will no longer be able to open the report. You can create a new one at any time." confirmLabel="Switch off" danger />}
                </>}
              </div>
            </article>
          );
        })}
      </section>
    </div>
  );
}