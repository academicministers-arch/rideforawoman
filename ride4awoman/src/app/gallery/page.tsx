import { getGallery } from "@/lib/content";
import { SiteShell, PageHeader } from "@/components/site/SiteShell";

export const metadata = { title: "Gallery" };
export const dynamic = "force-dynamic";

export default async function Gallery() {
  const images = await getGallery();
  return (
    <SiteShell>
      <PageHeader eyebrow="Gallery" title="Rooms, gardens and surroundings" />
      <section className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
        {images.length === 0 ? (
          <p className="text-ink-soft">Photos are coming soon.</p>
        ) : (
          <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
            {images.map((g) => (
              <li key={g.id} className={g.width && g.width >= 800 ? "col-span-2 sm:col-span-3 lg:col-span-4" : ""}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={g.url} alt={g.alt} loading="lazy" className={`w-full rounded-2xl object-cover shadow-soft ${g.width && g.width >= 800 ? "aspect-[3/1]" : "aspect-square"}`} />
                {g.caption && <p className="mt-1.5 text-xs text-ink-mute">{g.caption}</p>}
              </li>
            ))}
          </ul>
        )}
      </section>
    </SiteShell>
  );
}
