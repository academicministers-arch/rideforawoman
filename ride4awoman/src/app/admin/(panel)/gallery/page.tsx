import { asc } from "drizzle-orm";
import { ArrowDown, ArrowUp, ImagePlus, Star } from "lucide-react";
import { db } from "@/lib/db/client";
import { galleryImages } from "@/lib/db/schema";
import { requireAdmin } from "@/lib/auth";
import { imageKitConfigured, ikUrl } from "@/lib/imagekit";
import { ActionForm, ConfirmAction, PageHeader, SubmitButton } from "@/components/admin/ui";
import { deleteGalleryImage, moveGalleryImage, replaceGalleryImage, setPrimaryImage, updateGalleryImage, uploadGalleryImage } from "./actions";

export const metadata = { title: "Gallery" };
const SECTIONS = [["restaurant", "Restaurant"], ["accommodation", "Accommodation"], ["grounds", "Grounds and surroundings"]] as const;

export default async function GalleryAdmin() {
  const me = await requireAdmin();
  const rows = await db.select().from(galleryImages).orderBy(asc(galleryImages.displayOrder), asc(galleryImages.createdAt));
  const ik = imageKitConfigured();
  const hero = rows.filter((r) => r.published && r.isHero);
  const w = me.canWrite;
  return (
    <div className="space-y-6">
      <PageHeader title="Gallery" subtitle="Photographs shown on the home page, accommodation, restaurant and gallery pages. Order here is the order on the website." />

      {!ik && <p className="rounded-2xl bg-clay-50 px-4 py-3 text-sm text-clay-900 ring-1 ring-clay-200">ImageKit is not connected, so uploads are switched off. Add <code>IMAGEKIT_PUBLIC_KEY</code>, <code>IMAGEKIT_PRIVATE_KEY</code> and <code>IMAGEKIT_URL_ENDPOINT</code> to the server environment. Photos marked “bundled” ship with the app.</p>}

      {w && (
        <section className="card p-5 sm:p-6" aria-label="Upload a photograph">
          <h2 className="flex items-center gap-2 text-[15px] font-semibold"><ImagePlus className="h-4 w-4 text-clay-600" aria-hidden /> Upload a photograph</h2>
          <ActionForm action={uploadGalleryImage} className="mt-4 grid gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2"><label htmlFor="file" className="label">Photo (JPEG, PNG or WebP, up to 8 MB)</label><input id="file" name="file" type="file" accept="image/jpeg,image/png,image/webp" required disabled={!ik} className="field file:mr-3 file:rounded-lg file:border-0 file:bg-forest-50 file:px-3 file:py-1.5 file:text-sm file:font-medium file:text-forest-800" /></div>
            <div><label htmlFor="title" className="label">Title</label><input id="title" name="title" required maxLength={100} disabled={!ik} className="field" /></div>
            <div><label htmlFor="section" className="label">Section</label><select id="section" name="section" disabled={!ik} className="field">{SECTIONS.map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select></div>
            <div className="sm:col-span-2"><label htmlFor="alt" className="label">Description for screen readers</label><input id="alt" name="alt" required maxLength={250} disabled={!ik} className="field" placeholder="e.g. Veranda with wooden seats overlooking the forest" /></div>
            <div className="sm:col-span-2"><label htmlFor="caption" className="label">Caption <span className="font-normal text-ink-mute">(optional, shown in the gallery)</span></label><input id="caption" name="caption" maxLength={200} disabled={!ik} className="field" /></div>
            <div><SubmitButton className="btn-primary" pendingText="Uploading…">Upload</SubmitButton></div>
          </ActionForm>
        </section>
      )}

      <section className="card p-5 sm:p-6" aria-label="Layout preview">
        <h2 className="text-[15px] font-semibold">Home page preview</h2>
        <p className="text-xs text-ink-mute">The hero slideshow shows the photos marked “hero”, starting with the main hero image.</p>
        {hero.length === 0 ? <p className="mt-3 text-sm text-ink-mute">No hero photos selected. The first published photo is used.</p> : (
          <ol className="mt-3 flex gap-2 overflow-x-auto pb-1" aria-label="Hero slideshow order">
            {[...hero.filter((r) => r.isPrimary), ...hero.filter((r) => !r.isPrimary)].map((r, i) => (
              // eslint-disable-next-line @next/next/no-img-element
              <li key={r.id} className="relative shrink-0"><img src={ikUrl(r.url, 300, r.source)} alt={r.altText} className="h-20 w-28 rounded-2xl object-cover" /><span className="absolute left-1 top-1 rounded bg-black/60 px-1.5 text-[10px] font-semibold text-white">{i + 1}</span></li>
            ))}
          </ol>
        )}
      </section>

      <section aria-label="All photographs" className="space-y-4">
        {rows.length === 0 && <div className="card p-10 text-center text-sm text-ink-mute">No photographs yet.</div>}
        {rows.map((r, i) => (
          <article key={r.id} className="card overflow-hidden sm:flex">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={ikUrl(r.url, 400, r.source)} alt={r.altText} loading="lazy" className="h-48 w-full object-cover sm:m-3 sm:h-auto sm:w-56 sm:shrink-0 sm:rounded-2xl" />
            <div className="min-w-0 flex-1 p-4 sm:p-5">
              <div className="mb-3 flex flex-wrap items-center gap-2 text-xs">
                <span className="rounded-full bg-sand-100 px-2.5 py-1 font-semibold">#{i + 1}</span>
                {r.isPrimary && <span className="inline-flex items-center gap-1 rounded-full bg-clay-50 px-2.5 py-1 font-semibold text-clay-800"><Star className="h-3 w-3" /> Main hero</span>}
                {!r.published && <span className="rounded-full bg-sand-200 px-2.5 py-1 font-semibold">Hidden</span>}
                {r.source === "local" && <span className="rounded-full bg-sand-100 px-2.5 py-1 text-ink-mute">Bundled{r.width && r.width < 800 ? ` · low resolution (${r.width}px)` : ""}</span>}
                {w && <span className="ml-auto flex gap-1">
                  <ActionForm action={moveGalleryImage}><input type="hidden" name="id" value={r.id} /><input type="hidden" name="dir" value="up" /><button disabled={i === 0} className="rounded-full border border-sand-200 p-1.5 hover:bg-sand-100 disabled:opacity-30" aria-label={`Move ${r.title} earlier`}><ArrowUp className="h-4 w-4" /></button></ActionForm>
                  <ActionForm action={moveGalleryImage}><input type="hidden" name="id" value={r.id} /><input type="hidden" name="dir" value="down" /><button disabled={i === rows.length - 1} className="rounded-full border border-sand-200 p-1.5 hover:bg-sand-100 disabled:opacity-30" aria-label={`Move ${r.title} later`}><ArrowDown className="h-4 w-4" /></button></ActionForm>
                </span>}
              </div>
              <ActionForm action={updateGalleryImage} className="grid gap-3 sm:grid-cols-2">
                <input type="hidden" name="id" value={r.id} />
                <div><label className="label !mb-1 text-xs" htmlFor={`t${r.id}`}>Title</label><input id={`t${r.id}`} name="title" defaultValue={r.title} disabled={!w} required className="field !py-1.5" /></div>
                <div><label className="label !mb-1 text-xs" htmlFor={`s${r.id}`}>Section</label><select id={`s${r.id}`} name="section" defaultValue={r.section} disabled={!w} className="field !py-1.5">{SECTIONS.map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select></div>
                <div className="sm:col-span-2"><label className="label !mb-1 text-xs" htmlFor={`a${r.id}`}>Description for screen readers</label><input id={`a${r.id}`} name="alt" defaultValue={r.altText} disabled={!w} required className="field !py-1.5" /></div>
                <div className="sm:col-span-2"><label className="label !mb-1 text-xs" htmlFor={`c${r.id}`}>Caption</label><input id={`c${r.id}`} name="caption" defaultValue={r.caption ?? ""} disabled={!w} className="field !py-1.5" /></div>
                <div className="flex flex-wrap gap-5 text-sm sm:col-span-2">
                  <label className="flex items-center gap-2"><input type="checkbox" name="published" defaultChecked={r.published} disabled={!w} className="h-4 w-4 accent-forest-700" /> Published</label>
                  <label className="flex items-center gap-2"><input type="checkbox" name="isHero" defaultChecked={r.isHero} disabled={!w} className="h-4 w-4 accent-forest-700" /> Show in hero slideshow</label>
                </div>
                {w && <div className="sm:col-span-2"><SubmitButton>Save changes</SubmitButton></div>}
              </ActionForm>
              {w && (
                <div className="mt-4 flex flex-wrap items-start gap-2 border-t border-sand-200 pt-4">
                  {!r.isPrimary && <ActionForm action={setPrimaryImage}><input type="hidden" name="id" value={r.id} /><SubmitButton className="btn-outline btn-sm">Make main hero image</SubmitButton></ActionForm>}
                  {ik && <ActionForm action={replaceGalleryImage} className="flex items-center gap-2"><input type="hidden" name="id" value={r.id} /><label className="sr-only" htmlFor={`f${r.id}`}>Replacement photo</label><input id={`f${r.id}`} name="file" type="file" accept="image/jpeg,image/png,image/webp" required className="max-w-48 text-xs" /><SubmitButton className="btn-outline btn-sm" pendingText="Uploading…">Replace</SubmitButton></ActionForm>}
                  <span className="ml-auto"><ConfirmAction action={deleteGalleryImage} fields={{ id: r.id }} label="Remove" title="Remove this photo?" description={`“${r.title}” will disappear from the website${r.fileId ? " and be deleted from ImageKit" : ""}.`} confirmLabel="Remove photo" danger className="btn-outline btn-sm !border-red-300 !text-red-800" /></span>
                </div>
              )}
            </div>
          </article>
        ))}
      </section>
    </div>
  );
}