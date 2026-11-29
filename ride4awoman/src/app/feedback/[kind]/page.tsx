import { notFound } from "next/navigation";
import Link from "next/link";
import { loadPublishedForm } from "@/lib/forms/server";
import { SiteShell, PageHeader } from "@/components/site/SiteShell";
import { FeedbackForm } from "@/components/feedback/FeedbackForm";

export const dynamic = "force-dynamic";
const KINDS = ["accommodation", "restaurant"] as const;

export async function generateMetadata({ params }: { params: Promise<{ kind: string }> }) {
  const { kind } = await params;
  return { title: kind === "restaurant" ? "Restaurant feedback" : "Accommodation feedback" };
}

export default async function FeedbackPage({ params }: { params: Promise<{ kind: string }> }) {
  const { kind } = await params;
  if (!(KINDS as readonly string[]).includes(kind)) notFound();
  const data = await loadPublishedForm(kind);
  const isRest = kind === "restaurant";
  return (
    <SiteShell hero={<PageHeader eyebrow="Your voice" title={isRest ? "Restaurant feedback" : "Accommodation feedback"} intro={data?.ver?.intro ?? undefined} />}>
      {/* bottom padding keeps the Submit button clear of the floating support button */}
      <section className="mx-auto max-w-2xl px-4 pb-32 pt-10 sm:px-6">
        {data ? (
          <FeedbackForm kind={kind as "accommodation" | "restaurant"} versionId={data.ver.id} questions={data.questions} />
        ) : (
          <div className="card p-8 text-center"><h2 className="text-xl font-semibold">This form is not available right now</h2><p className="mt-2 text-ink-soft">Please try again later or contact us directly.</p><Link href="/contact" className="btn-outline mt-5">Contact us</Link></div>
        )}
      </section>
    </SiteShell>
  );
}