import Link from "next/link";
import { CheckCircle2, MessageCircle } from "lucide-react";
import { CONTACT } from "@/lib/contact";
import { getGallery } from "@/lib/content";
import { SiteShell, PageHeader } from "@/components/site/SiteShell";

export const metadata = { title: "Restaurant" };
export const dynamic = "force-dynamic";

export default async function Restaurant() {
  const images = await getGallery();
  const own = images.filter((i) => i.section === "restaurant");
  const pics = own.slice(0, 4);

  return (
    <SiteShell hero={<PageHeader eyebrow="Eat with us" title="On-site restaurant" intro="Traditional local food, local tea and coffee, and a peaceful place to enjoy the river and the birds of the forest." image={own[0] ?? null} />}>

      <section className="mx-auto max-w-6xl px-5 py-16 sm:px-8 sm:py-20">
        <div className="grid gap-12 md:grid-cols-2 md:gap-16">
          <div className="space-y-4 text-ink-soft">
            <h2 className="text-3xl font-semibold text-ink">From our kitchen</h2>
            <ul className="space-y-3">
              {[
                "Traditional local food cooked in a charcoal kitchen, for the real taste of Ugandan cooking",
                "Local tea and coffee, with service all day",
                "Continental food is also possible",
                "Meals can be adapted to needs: vegetarian, vegan, gluten free and allergens",
                "A small bar with wine, beer and a selection of spirits",
                "Engagi Cafe for a relaxed drink or snack",
              ].map((t) => (
                <li key={t} className="flex gap-3.5 rounded-2xl bg-white p-4 shadow-soft ring-1 ring-sand-200/70"><span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-clay-50"><CheckCircle2 className="h-4 w-4 text-clay-600" aria-hidden /></span><span className="pt-1 text-ink-soft">{t}</span></li>
              ))}
            </ul>
            <p className="text-sm text-ink-mute">To dine in the dining area, please make a reservation through our reservation desk.</p>
            <div className="flex flex-col gap-3 pt-2 sm:flex-row">
              <a href={`${CONTACT.whatsappUrl}?text=${encodeURIComponent("Hello Ride 4 a Woman, I would like to reserve a table.")}`} target="_blank" rel="noopener noreferrer" className="btn-clay"><MessageCircle className="h-4 w-4" /> Reserve on WhatsApp</a>
              <Link href="/feedback/restaurant" className="btn-outline">Restaurant feedback</Link>
            </div>
          </div>
          {pics.length > 0 && (
            <div className="grid grid-cols-2 gap-3">
              {pics.map((g) => (
                // eslint-disable-next-line @next/next/no-img-element
                <img key={g.id} src={g.url} alt={g.alt} loading="lazy" className="aspect-square w-full rounded-[1.75rem] object-cover shadow-soft" />
              ))}
            </div>
          )}
        </div>
      </section>
    </SiteShell>
  );
}