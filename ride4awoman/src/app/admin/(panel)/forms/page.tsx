import Link from "next/link";
import { BedDouble, UtensilsCrossed } from "lucide-react";
import { requireAdmin } from "@/lib/auth";
import { getFormState } from "@/lib/forms/server";
import { fmtDate } from "@/lib/utils";
import { PageHeader } from "@/components/admin/ui";

export const metadata = { title: "Form builder" };

export default async function FormsIndex() {
  await requireAdmin();
  const states = await Promise.all((["accommodation", "restaurant"] as const).map(async (k) => ({ k, ...(await getFormState(k)) })));
  return (
    <div className="space-y-5">
      <PageHeader title="Form builder" subtitle="Edit the questions guests see. Changes never alter feedback that was already submitted." />
      <div className="grid gap-4 md:grid-cols-2">
        {states.map((s) => (
          <article key={s.k} className="card p-5 sm:p-6">
            <div className="flex items-center gap-3"><span className={`inline-flex h-11 w-11 items-center justify-center rounded-full text-white ${s.k === "accommodation" ? "bg-forest-500" : "bg-clay-500"}`}>{s.k === "accommodation" ? <BedDouble className="h-5 w-5" aria-hidden /> : <UtensilsCrossed className="h-5 w-5" aria-hidden />}</span><h2 className="text-lg font-semibold capitalize">{s.k} feedback</h2></div>
            <dl className="mt-5 grid grid-cols-2 gap-3 text-sm">
              <div className="rounded-2xl bg-sand-50 p-3"><dt className="text-xs text-ink-mute">Published version</dt><dd className="font-medium">{s.pub ? `v${s.pub.versionNumber} · ${s.published.length} questions` : "None"}</dd></div>
              <div className="rounded-2xl bg-sand-50 p-3"><dt className="text-xs text-ink-mute">Published</dt><dd className="font-medium">{s.pub?.publishedAt ? fmtDate(s.pub.publishedAt, false) : "—"}</dd></div>
              <div className="rounded-2xl bg-sand-50 p-3"><dt className="text-xs text-ink-mute">Responses so far</dt><dd className="font-medium">{s.responses}</dd></div>
              <div className="rounded-2xl bg-sand-50 p-3"><dt className="text-xs text-ink-mute">Draft</dt><dd className="font-medium">{s.draft ? <span className="text-clay-700">Unpublished changes</span> : "None"}</dd></div>
            </dl>
            <div className="mt-5 flex flex-wrap gap-2"><Link href={`/admin/forms/${s.k}`} className="btn-primary btn-sm">Edit questions</Link><Link href={`/feedback/${s.k}`} target="_blank" className="btn-outline btn-sm">View live form</Link></div>
          </article>
        ))}
      </div>
    </div>
  );
}