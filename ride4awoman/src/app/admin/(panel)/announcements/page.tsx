import { desc } from "drizzle-orm";
import { Megaphone } from "lucide-react";
import { db } from "@/lib/db/client";
import { announcements } from "@/lib/db/schema";
import { requireAdmin } from "@/lib/auth";
import { imageKitConfigured, ikUrl } from "@/lib/imagekit";
import { fmtDate } from "@/lib/utils";
import { ActionForm, ConfirmAction, PageHeader, SubmitButton } from "@/components/admin/ui";
import { deleteAnnouncement, saveAnnouncement, setAnnouncementActive } from "./actions";

export const metadata = { title: "Announcements" };
const toLocalInput = (d: Date | null) => (d ? new Date(d.getTime() + (Number(process.env.BUSINESS_UTC_OFFSET_HOURS ?? 3) || 0) * 3600_000).toISOString().slice(0, 16) : "");

function Fields({ a, ik, w }: { a?: typeof announcements.$inferSelect; ik: boolean; w: boolean }) {
  const k = a?.id ?? "new";
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      {a && <input type="hidden" name="id" value={a.id} />}
      <div className="sm:col-span-2"><label htmlFor={`t-${k}`} className="label">Title</label><input id={`t-${k}`} name="title" required maxLength={120} defaultValue={a?.title} disabled={!w} className="field" /></div>
      <div className="sm:col-span-2"><label htmlFor={`d-${k}`} className="label">Description</label><textarea id={`d-${k}`} name="description" required rows={3} maxLength={1000} defaultValue={a?.description} disabled={!w} className="field" /></div>
      <div><label htmlFor={`p-${k}`} className="label">Publish on <span className="font-normal text-ink-mute">(optional, leave empty for now)</span></label><input id={`p-${k}`} name="publishAt" type="datetime-local" defaultValue={toLocalInput(a?.publishAt ?? null)} disabled={!w} className="field" /></div>
      <div><label htmlFor={`i-${k}`} className="label">Image <span className="font-normal text-ink-mute">(optional)</span></label><input id={`i-${k}`} name="image" type="file" accept="image/jpeg,image/png,image/webp" disabled={!w || !ik} className="field" />{!ik && <p className="hint">Connect ImageKit to add images.</p>}</div>
      <div className="flex flex-wrap gap-5 text-sm sm:col-span-2">
        <label className="flex items-center gap-2"><input type="checkbox" name="active" defaultChecked={a?.active ?? false} disabled={!w} className="h-4 w-4 accent-forest-700" /> Published (visible on the website)</label>
        {a?.imageUrl && <label className="flex items-center gap-2"><input type="checkbox" name="removeImage" disabled={!w} className="h-4 w-4 accent-forest-700" /> Remove current image</label>}
      </div>
      {w && <div className="sm:col-span-2"><SubmitButton>{a ? "Save changes" : "Create announcement"}</SubmitButton></div>}
    </div>
  );
}

export default async function AnnouncementsAdmin() {
  const me = await requireAdmin();
  const rows = await db.select().from(announcements).orderBy(desc(announcements.createdAt));
  const ik = imageKitConfigured(), w = me.canWrite, now = Date.now();
  const status = (a: (typeof rows)[number]) => !a.active ? ["Unpublished", "bg-sand-100 text-ink-soft"] : a.publishAt && a.publishAt.getTime() > now ? [`Scheduled · ${fmtDate(a.publishAt)}`, "bg-clay-50 text-clay-800"] : ["Live", "bg-forest-50 text-forest-800"];
  return (
    <div className="space-y-6">
      <PageHeader title="Announcements" subtitle="Shown in the News section of the home page once published. Unpublished and scheduled items are never visible to guests." />
      {w && <section className="card p-5 sm:p-6" aria-label="New announcement"><h2 className="flex items-center gap-2 text-[15px] font-semibold"><Megaphone className="h-4 w-4 text-clay-600" aria-hidden /> New announcement</h2><ActionForm action={saveAnnouncement} className="mt-4"><Fields ik={ik} w={w} /></ActionForm></section>}
      <section aria-label="All announcements" className="space-y-3">
        {rows.length === 0 && <div className="card p-10 text-center text-sm text-ink-mute">No announcements yet.</div>}
        {rows.map((a) => { const [label, cls] = status(a); return (
          <details key={a.id} className="card group">
            <summary className="flex cursor-pointer list-none flex-wrap items-center gap-3 p-4 sm:px-6">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              {a.imageUrl && <img src={ikUrl(a.imageUrl, 120, "imagekit")} alt="" className="h-11 w-11 rounded-2xl object-cover" />}
              <span className="font-medium">{a.title}</span><span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${cls}`}>{label}</span>
              <span className="ml-auto inline-flex h-8 items-center rounded-full border border-sand-200 px-3 text-xs font-semibold text-ink-soft group-open:hidden">Edit</span>
            </summary>
            <div className="border-t border-sand-200 p-5 sm:p-6">
              <ActionForm action={saveAnnouncement}><Fields a={a} ik={ik} w={w} /></ActionForm>
              {w && <div className="mt-4 flex flex-wrap gap-2 border-t border-sand-200 pt-4">
                <ActionForm action={setAnnouncementActive}><input type="hidden" name="id" value={a.id} /><input type="hidden" name="active" value={a.active ? "0" : "1"} /><SubmitButton className="btn-outline btn-sm">{a.active ? "Unpublish" : "Publish now"}</SubmitButton></ActionForm>
                <ConfirmAction action={deleteAnnouncement} fields={{ id: a.id }} label="Delete" title="Delete this announcement?" description={`“${a.title}” will be permanently removed.`} confirmLabel="Delete" danger className="btn-outline btn-sm !border-red-300 !text-red-800" />
              </div>}
            </div>
          </details>
        ); })}
      </section>
    </div>
  );
}