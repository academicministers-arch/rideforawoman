import Link from "next/link";
import { BedDouble, UtensilsCrossed } from "lucide-react";
import { SiteShell, PageHeader } from "@/components/site/SiteShell";

export const metadata = { title: "Feedback" };

export default function FeedbackHub() {
  return (
    <SiteShell hero={<PageHeader eyebrow="Your voice" title="Share your experience" intro="Your comments help us improve every stay and every meal. It takes only a few minutes, and your name is optional." />}>
      <section className="mx-auto max-w-6xl px-5 py-16 sm:px-8 sm:py-20">
        <div className="grid gap-6 md:grid-cols-2">
          <article className="card p-7 sm:p-8">
            <span className="inline-flex h-12 w-12 items-center justify-center rounded-full bg-forest-500 text-white"><BedDouble className="h-6 w-6" aria-hidden /></span>
            <h2 className="mt-5 text-2xl font-semibold">Accommodation feedback</h2>
            <p className="mt-2 text-sm text-ink-soft">Tell us about your stay, rooms, service and cleanliness.</p>
            <Link href="/feedback/accommodation" className="btn-primary mt-5">Start</Link>
          </article>
          <article className="card p-7 sm:p-8">
            <span className="inline-flex h-12 w-12 items-center justify-center rounded-full bg-clay-500 text-white"><UtensilsCrossed className="h-6 w-6" aria-hidden /></span>
            <h2 className="mt-5 text-2xl font-semibold">Restaurant feedback</h2>
            <p className="mt-2 text-sm text-ink-soft">Tell us about your meal and your time in our restaurant.</p>
            <Link href="/feedback/restaurant" className="btn-clay mt-5">Start</Link>
          </article>
        </div>
      </section>
    </SiteShell>
  );
}