import Link from "next/link";
import { ArrowRight, BedDouble, HeartHandshake, Images, UtensilsCrossed } from "lucide-react";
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

  const cards = [
    { href: "/accommodation", icon: BedDouble, title: "Accommodation", text: "A warm welcome, comfortable rooms and gardens close to Bwindi.", color: "text-forest-600" },
    { href: "/restaurant", icon: UtensilsCrossed, title: "Restaurant", text: "Traditional Ugandan food from a charcoal kitchen, with tea and coffee all day.", color: "text-clay-500" },
    { href: "/gallery", icon: Images, title: "Gallery", text: "Rooms, gardens and the forest setting in photographs.", color: "text-forest-600" },
  ];

  return (
    <SiteShell>
      <HeroCarousel slides={slides} />

      <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6" aria-labelledby="about">
        <div className="grid items-center gap-10 md:grid-cols-2">
          <div>
            <p className="eyebrow">Welcome</p>
            <h2 id="about" className="mt-2 text-3xl sm:text-4xl">A home away from home in Bwindi</h2>
            <p className="mt-4 text-ink-soft">
              Ride 4 a Woman is a guesthouse and restaurant close to Bwindi&apos;s gorilla trekking headquarters, offering an authentic Ugandan experience.
            </p>
            <p className="mt-3 flex items-center gap-2 font-medium text-forest-700"><HeartHandshake className="h-5 w-5" /> When you stay with us, you are giving back.</p>
            <Link href="/about" className="btn-outline mt-6">Our story <ArrowRight className="h-4 w-4" /></Link>
          </div>
          <div className="grid grid-cols-2 gap-3">
            {tiles.map((g, i) => (
              // eslint-disable-next-line @next/next/no-img-element
              <img key={g.id} src={g.url} alt={g.alt} loading="lazy" className={`aspect-square w-full rounded-2xl object-cover shadow-soft ${i % 2 ? "mt-6" : ""}`} />
            ))}
          </div>
        </div>
      </section>

      <section className="bg-sand-100 py-16" aria-labelledby="explore-h">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <p className="eyebrow">Explore</p>
          <h2 id="explore-h" className="mt-2 text-3xl sm:text-4xl">Plan your visit</h2>
          <div className="mt-8 grid gap-6 md:grid-cols-3">
            {cards.map((c) => (
              <Link key={c.href} href={c.href} className="card group p-6 transition hover:-translate-y-0.5 hover:shadow-lg">
                <c.icon className={`h-7 w-7 ${c.color}`} />
                <h3 className="mt-4 text-xl">{c.title}</h3>
                <p className="mt-2 text-sm text-ink-soft">{c.text}</p>
                <span className="mt-4 inline-flex items-center gap-1 text-sm font-medium text-forest-700">Learn more <ArrowRight className="h-4 w-4 transition group-hover:translate-x-1" /></span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="bg-ink py-16 text-white" aria-labelledby="why">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <p className="eyebrow !text-sand-300">Your voice</p>
          <h2 id="why" className="mt-2 max-w-2xl text-3xl sm:text-4xl">Why your feedback matters</h2>
          <p className="mt-4 max-w-2xl text-sand-200">
            Your comments help our team improve every stay and every meal. It takes only a few minutes, and your name is optional.
          </p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <Link href="/feedback" className="btn bg-white text-ink hover:bg-sand-100">Share your feedback</Link>
            <Link href="/contact" className="btn border border-white/60 text-white hover:bg-white/10">Contact us</Link>
          </div>
        </div>
      </section>

      {announcements.length > 0 && (
        <section className="bg-sand-100 py-14" aria-labelledby="news-h">
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <p className="eyebrow">News</p>
            <h2 id="news-h" className="mt-2 text-3xl">Announcements</h2>
            <ul className="mt-6 grid gap-4 md:grid-cols-2">
              {announcements.map((a) => (
                <li key={a.id} className="card flex gap-4 p-5">
                  {a.imageUrl && /* eslint-disable-next-line @next/next/no-img-element */ <img src={a.imageUrl} alt="" className="h-20 w-20 shrink-0 rounded-xl object-cover" />}
                  <div>
                    <h3 className="text-lg">{a.title}</h3>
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
