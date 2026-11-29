import Link from "next/link";
import { ArrowRight, ArrowUpRight, BedDouble, HeartHandshake, Images, UtensilsCrossed } from "lucide-react";
import { getGallery, getPublishedAnnouncements } from "@/lib/content";
import { SiteShell } from "@/components/site/SiteShell";
import { HeroCarousel } from "@/components/site/HeroCarousel";

export const dynamic = "force-dynamic";

export default async function Home() {
  const [images, announcements] = await Promise.all([getGallery(), getPublishedAnnouncements()]);
  const heroImgs = images.filter((i) => i.isHero);
  const primary = heroImgs.find((i) => i.isPrimary);
  const ordered = primary ? [primary, ...heroImgs.filter((i) => i !== primary)] : heroImgs;
  const slides = (ordered.length ? ordered : images.slice(0, 1)).map((i) => ({ url: i.url, srcSet: i.srcSet, alt: i.alt || "Ride 4 a Woman", width: i.width }));
  const tiles = images.filter((i) => (i.width ? i.width < 800 : true)).slice(0, 4);

  // One real photograph per card, taken from the matching gallery section (falls back to a colour wash).
  const pick = (section: string, skip = 0) => images.filter((i) => i.section === section)[skip] ?? null;
  const cards = [
    { href: "/accommodation", icon: BedDouble, title: "Accommodation", text: "A warm welcome, comfortable rooms and gardens close to Bwindi.", img: pick("accommodation"), tint: "from-forest-700 to-forest-900" },
    { href: "/restaurant", icon: UtensilsCrossed, title: "Restaurant", text: "Traditional Ugandan food from a charcoal kitchen, with tea and coffee all day.", img: pick("restaurant"), tint: "from-clay-600 to-clay-800" },
    { href: "/gallery", icon: Images, title: "Gallery", text: "Rooms, gardens and the forest setting in photographs.", img: pick("grounds") ?? images[0] ?? null, tint: "from-forest-600 to-forest-800" },
  ];
  const cta = tiles[0] ?? images[0] ?? null;

  return (
    <SiteShell hero={<HeroCarousel slides={slides} />}>
      <section className="bg-sand-50" aria-labelledby="about">
        <div className="mx-auto max-w-6xl px-5 py-20 sm:px-8 sm:py-24">
          <div className="grid items-center gap-12 md:grid-cols-2 lg:gap-16">
            <div>
              <p className="eyebrow">Welcome</p>
              <h2 id="about" className="mt-3 text-3xl font-light leading-tight sm:text-5xl">A home away from home in <span className="font-semibold">Bwindi</span></h2>
              <p className="mt-5 text-lg text-ink-soft">
                Ride 4 a Woman is a guesthouse and restaurant close to Bwindi&apos;s gorilla trekking headquarters, offering an authentic Ugandan experience.
              </p>
              <p className="mt-5 inline-flex items-center gap-2.5 rounded-full bg-forest-50 px-4 py-2.5 text-sm font-semibold text-forest-800"><HeartHandshake className="h-5 w-5" aria-hidden /> When you stay with us, you are giving back.</p>
              <div className="mt-8"><Link href="/about" className="btn-primary">Our story <ArrowRight className="h-4 w-4" aria-hidden /></Link></div>
            </div>
            <div className="grid grid-cols-2 gap-3 sm:gap-4">
              {tiles.map((g, i) => (
                // eslint-disable-next-line @next/next/no-img-element
                <img key={g.id} src={g.url} alt={g.alt} loading="lazy" className={`aspect-[4/5] w-full rounded-[1.75rem] object-cover shadow-soft ${i % 2 ? "mt-8" : ""}`} />
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="bg-sand-100" aria-labelledby="explore-h">
        <div className="mx-auto max-w-6xl px-5 py-20 sm:px-8 sm:py-24">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div><p className="eyebrow">Explore</p><h2 id="explore-h" className="mt-3 text-3xl font-light sm:text-5xl">Plan your <span className="font-semibold">visit</span></h2></div>
          </div>
          <div className="mt-10 grid gap-5 md:grid-cols-3">
            {cards.map((c) => (
              <Link key={c.href} href={c.href} className="group relative isolate flex min-h-[26rem] flex-col justify-end overflow-hidden rounded-[2rem] p-6 text-white shadow-soft focus-visible:outline">
                <div className={`absolute inset-0 -z-20 bg-gradient-to-br ${c.tint}`} aria-hidden />
                {c.img && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={c.img.url} srcSet={c.img.srcSet} sizes="(min-width:768px) 33vw, 100vw" alt="" aria-hidden loading="lazy" className="absolute inset-0 -z-20 h-full w-full object-cover transition duration-700 group-hover:scale-105" />
                )}
                <div className="absolute inset-0 -z-10 bg-gradient-to-t from-forest-900/90 via-forest-900/30 to-transparent" aria-hidden />
                <span className="absolute left-6 top-6 inline-flex h-11 w-11 items-center justify-center rounded-full bg-sand-50/95 text-forest-800 shadow-md"><c.icon className="h-5 w-5" aria-hidden /></span>
                <span className="absolute right-6 top-6 inline-flex h-11 w-11 items-center justify-center rounded-full border border-white/60 bg-white/10 backdrop-blur transition group-hover:bg-white group-hover:text-ink"><ArrowUpRight className="h-5 w-5" aria-hidden /></span>
                <h3 className="text-2xl font-semibold">{c.title}</h3>
                <p className="mt-2 text-sm text-sand-100/90">{c.text}</p>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="bg-sand-50" aria-labelledby="why">
        <div className="mx-auto max-w-6xl px-5 py-20 sm:px-8 sm:py-24">
          <div className="relative isolate overflow-hidden rounded-[2rem] bg-forest-900 text-white sm:rounded-[2.25rem]">
            {cta && (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={cta.url} alt="" aria-hidden loading="lazy" className="absolute inset-y-0 right-0 -z-10 hidden h-full w-1/2 object-cover md:block" />
            )}
            <div className="absolute inset-0 -z-10 bg-gradient-to-r from-forest-900 via-forest-900/95 to-forest-900/40 md:via-forest-900" aria-hidden />
            <div className="max-w-xl px-7 py-14 sm:px-12 sm:py-20">
              <p className="inline-flex items-center rounded-full border border-white/30 bg-white/10 px-3.5 py-1.5 text-xs font-semibold uppercase tracking-[.16em] text-sand-100">Your voice</p>
              <h2 id="why" className="mt-5 text-3xl font-light leading-tight sm:text-5xl">Why your feedback <span className="font-semibold">matters</span></h2>
              <p className="mt-5 text-sand-200/90">
                Your comments help our team improve every stay and every meal. It takes only a few minutes, and your name is optional.
              </p>
              <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                <Link href="/feedback" className="btn bg-clay-500 text-white hover:bg-clay-400">Share your feedback</Link>
                <Link href="/contact" className="btn border border-white/50 text-white hover:bg-white/10">Contact us</Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {announcements.length > 0 && (
        <section className="bg-sand-100" aria-labelledby="news-h">
          <div className="mx-auto max-w-6xl px-5 py-20 sm:px-8">
            <p className="eyebrow">News</p>
            <h2 id="news-h" className="mt-3 text-3xl font-light sm:text-4xl">Announcements</h2>
            <ul className="mt-8 grid gap-5 md:grid-cols-2">
              {announcements.map((a) => (
                <li key={a.id} className="card flex gap-5 p-5 sm:p-6">
                  {a.imageUrl && /* eslint-disable-next-line @next/next/no-img-element */ <img src={a.imageUrl} alt="" className="h-24 w-24 shrink-0 rounded-2xl object-cover" />}
                  <div>
                    <h3 className="text-lg font-semibold">{a.title}</h3>
                    <p className="mt-1 whitespace-pre-line text-sm text-ink-soft">{a.description}</p>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}
    </SiteShell>
  );
}