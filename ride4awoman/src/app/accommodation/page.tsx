import Link from "next/link";
import { CheckCircle2, MessageCircle } from "lucide-react";
import { CONTACT } from "@/lib/contact";
import { getGallery } from "@/lib/content";
import { SiteShell, PageHeader } from "@/components/site/SiteShell";

export const metadata = { title: "Accommodation" };
export const dynamic = "force-dynamic";

export default async function Accommodation() {
  const images = await getGallery();
  const own = images.filter((i) => i.section === "accommodation");
  const pics = own.slice(0, 6);

  return (
    <SiteShell>
      <PageHeader eyebrow="Stay with us" title="Guesthouse accommodation" intro="A guesthouse on the doorstep of Bwindi Impenetrable Forest, home of Uganda's mountain gorillas. Come and feel at home." />

      <section className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
        <div className="grid gap-10 md:grid-cols-2">
          <div className="space-y-4 text-ink-soft">
            <h2 className="text-2xl text-ink">What to expect</h2>
            <ul className="space-y-3">
              {[
                "Rooms with canopy mosquito nets and African print cushions",
                "A veranda and gardens to relax in, with chameleons and birdlife for company",
                "Named accommodation including Noel's Cottage and a house named after Mwebesa",
                "Local food in our on-site restaurant during your stay",
              ].map((t) => (
                <li key={t} className="flex gap-3"><CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-forest-600" />{t}</li>
              ))}
            </ul>
            <p className="text-sm text-ink-mute">To enquire about rooms and availability, please contact our reservation desk.</p>
            <div className="flex flex-col gap-3 pt-2 sm:flex-row">
              <a href={`${CONTACT.whatsappUrl}?text=${encodeURIComponent("Hello Ride 4 a Woman, I would like to enquire about accommodation.")}`} target="_blank" rel="noopener noreferrer" className="btn-primary"><MessageCircle className="h-4 w-4" /> Enquire on WhatsApp</a>
              <Link href="/feedback/accommodation" className="btn-outline">Accommodation feedback</Link>
            </div>
          </div>
          {pics.length > 0 && (
            <div className={`grid gap-3 ${pics.length > 1 ? "grid-cols-2" : "grid-cols-1"}`}>
              {pics.map((g) => (
                // eslint-disable-next-line @next/next/no-img-element
                <img key={g.id} src={g.url} alt={g.alt} loading="lazy" className={`w-full rounded-2xl object-cover shadow-soft ${pics.length > 1 ? "aspect-square" : "aspect-[4/3]"}`} />
              ))}
            </div>
          )}
        </div>
      </section>

    </SiteShell>
  );
}
