import Link from "next/link";
import { BedDouble, UtensilsCrossed } from "lucide-react";
import { requireAdmin } from "@/lib/auth";
import { getFormState } from "@/lib/forms/server";
import { fmtDate } from "@/lib/utils";

export const metadata = { title: "Form builder" };

export default async function FormsIndex() {
  await requireAdmin();
  const states = await Promise.all((["accommodation", "restaurant"] as const).map(async (k) => ({ k, ...(await getFormState(k)) })));
  return (
    <div className="space-y-5">
      <div><h1 className="text-2xl">Form builder</h1><p className="text-sm text-ink-mute">Edit the questions guests see. Changes never alter feedback that was already submitted.</p></div>
      <div className="grid gap-4 md:grid-cols-2">
        {states.map((s) => (
          <article key={s.k} className="card p-5">
            <div className="flex items-center gap-3">{s.k === "accommodation" ? <BedDouble className="h-6 w-6 text-forest-600" /> : <UtensilsCrossed className="h-6 w-6 text-clay-500" />}<h2 className="text-lg capitalize">{s.k} feedback</h2></div>
            <dl className="mt-4 grid grid-cols-2 gap-3 text-sm">
              <div><dt className="text-xs text-ink-mute">Published version</dt><dd className="font-medium">{s.pub ? `v${s.pub.versionNumber} · ${s.published.length} questions` : "None"}</dd></div>
              <div><dt className="text-xs text-ink-mute">Published</dt><dd className="font-medium">{s.pub?.publishedAt ? fmtDate(s.pub.publishedAt, false) : "—"}</dd></div>
              <div><dt className="text-xs text-ink-mute">Responses so far</dt><dd className="font-medium">{s.responses}</dd></div>
              <div><dt className="text-xs text-ink-mute">Draft</dt><dd className="font-medium">{s.draft ? <span className="text-clay-700">Unpublished changes</span> : "None"}</dd></div>
            </dl>
            <div className="mt-5 flex gap-2"><Link href={`/admin/forms/${s.k}`} className="btn-primary btn-sm">Edit questions</Link><Link href={`/feedback/${s.k}`} target="_blank" className="btn-outline btn-sm">View live form</Link></div>
          </article>
        ))}
      </div>
    </div>
  );
}
