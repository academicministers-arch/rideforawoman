import Link from "next/link";
import { BedDouble, UtensilsCrossed } from "lucide-react";
import { SiteShell, PageHeader } from "@/components/site/SiteShell";

export const metadata = { title: "Feedback" };

export default function FeedbackHub() {
  return (
    <SiteShell>
      <PageHeader eyebrow="Your voice" title="Share your experience" intro="Your comments help us improve every stay and every meal. It takes only a few minutes, and your name is optional." />
      <section className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
        <div className="grid gap-6 md:grid-cols-2">
          <article className="card p-6">
            <BedDouble className="h-7 w-7 text-forest-600" />
            <h2 className="mt-3 text-xl">Accommodation feedback</h2>
            <p className="mt-2 text-sm text-ink-soft">Tell us about your stay, rooms, service and cleanliness.</p>
            <Link href="/feedback/accommodation" className="btn-primary mt-5">Start</Link>
          </article>
          <article className="card p-6">
            <UtensilsCrossed className="h-7 w-7 text-clay-500" />
            <h2 className="mt-3 text-xl">Restaurant feedback</h2>
            <p className="mt-2 text-sm text-ink-soft">Tell us about your meal and your time in our restaurant.</p>
            <Link href="/feedback/restaurant" className="btn-clay mt-5">Start</Link>
          </article>
        </div>
      </section>
    </SiteShell>
  );
}
