import { Mail, MapPin, MessageCircle, Phone } from "lucide-react";
import { CONTACT } from "@/lib/contact";
import { SiteShell, PageHeader } from "@/components/site/SiteShell";

export const metadata = { title: "Contact" };

export default function Contact() {
  return (
    <SiteShell hero={<PageHeader eyebrow="Customer support" title="We are here to help" intro="Chat with Ride4awoman AI using the button at the bottom right of this page, or reach our team directly." />}>
      <section className="mx-auto max-w-6xl px-5 py-16 sm:px-8 sm:py-20">
        <div className="grid gap-4 sm:grid-cols-2">
          <a href={`${CONTACT.whatsappUrl}?text=${encodeURIComponent("Hello Ride for a Woman, I need assistance. Could you please help me?")}`} target="_blank" rel="noopener noreferrer" className="card flex items-center gap-4 p-5 transition hover:-translate-y-0.5 hover:shadow-lg">
            <span className="inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-forest-50"><MessageCircle className="h-6 w-6 text-[#128C4A]" aria-hidden /></span>
            <span><span className="block font-semibold">Chat on WhatsApp</span><span className="text-sm text-ink-mute">{CONTACT.whatsappInternational}</span></span>
          </a>
          <a href={CONTACT.telUrl} className="card flex items-center gap-4 p-5 transition hover:-translate-y-0.5 hover:shadow-lg">
            <span className="inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-clay-50"><Phone className="h-6 w-6 text-clay-600" aria-hidden /></span>
            <span><span className="block font-semibold">Call for urgent assistance</span><span className="text-sm text-ink-mute">{CONTACT.whatsappInternational}</span></span>
          </a>
        </div>
        <address className="card mt-6 space-y-4 p-6 text-sm sm:p-8 not-italic text-ink-soft">
          <p className="flex gap-3"><MapPin className="mt-0.5 h-4 w-4 shrink-0" /> <span>{CONTACT.postal}<br />{CONTACT.location}</span></p>
          <p className="flex gap-3"><Phone className="mt-0.5 h-4 w-4 shrink-0" /> <span>{CONTACT.whatsappInternational} · {CONTACT.secondPhone}</span></p>
          <p className="flex gap-3"><Mail className="mt-0.5 h-4 w-4 shrink-0" /> <a href={`mailto:${CONTACT.email}`} className="hover:underline">{CONTACT.email}</a></p>
        </address>
      </section>
    </SiteShell>
  );
}