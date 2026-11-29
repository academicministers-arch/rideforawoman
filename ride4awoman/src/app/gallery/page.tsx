import { getGallery } from "@/lib/content";
import { SiteShell, PageHeader } from "@/components/site/SiteShell";

export const metadata = { title: "Gallery" };
export const dynamic = "force-dynamic";

export default async function Gallery() {
  const images = await getGallery();
  return (
    <SiteShell hero={<PageHeader eyebrow="Gallery" title="Rooms, gardens and surroundings" image={images[0] ?? null} />}>
      <section className="mx-auto max-w-6xl px-5 py-16 sm:px-8 sm:py-20">
        {images.length === 0 ? (
          <p className="text-ink-soft">Photos are coming soon.</p>
        ) : (
          <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4">
            {images.map((g) => (
              <li key={g.id} className={g.width && g.width >= 800 ? "col-span-2 sm:col-span-3 lg:col-span-4" : ""}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={g.url} alt={g.alt} loading="lazy" className={`w-full rounded-[1.75rem] object-cover shadow-soft ${g.width && g.width >= 800 ? "aspect-[3/1]" : "aspect-square"}`} />
                {g.caption && <p className="mt-2 px-1 text-xs text-ink-mute">{g.caption}</p>}
              </li>
            ))}
          </ul>
        )}
      </section>
    </SiteShell>
  );
}