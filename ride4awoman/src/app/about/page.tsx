import Link from "next/link";
import { Droplets, HandCoins, HeartHandshake, Sun, Users } from "lucide-react";
import { SiteShell, PageHeader } from "@/components/site/SiteShell";

export const metadata = { title: "About us" };

const impact = [
  { icon: Users, label: "Jobs and new skills for women and families" },
  { icon: Droplets, label: "Safe drinking water for the community" },
  { icon: Sun, label: "Solar power for homes without electricity" },
  { icon: HandCoins, label: "Microcredit for local business development" },
];

export default function About() {
  return (
    <SiteShell hero={<PageHeader eyebrow="About us" title="A women-focused lodge and restaurant in Bwindi" intro="Ride 4 a Woman is a guesthouse and restaurant close to Bwindi's gorilla trekking headquarters in Uganda." />}>
      <section className="mx-auto max-w-3xl px-5 py-16 sm:px-8 sm:py-20">
        <div className="space-y-5 text-lg text-ink-soft">
          <p>Ride 4 a Woman is a Ugandan non-governmental organisation based in Bwindi, next to Bwindi Impenetrable Forest National Park. It supports women facing poverty, HIV, domestic violence, single motherhood, widowhood and lack of schooling. Around 60 women come every day to work and find a safe place and support.</p>
          <p>We offer an authentic Ugandan experience: a warm welcome, local food and a peaceful setting beside the river and forest.</p>
          <p>The income from our guests supports the women and families of Bwindi. When you stay or dine with us, you are giving back to the whole community.</p>
        </div>
        <h2 className="mt-16 flex items-center gap-3 text-3xl font-semibold"><span className="inline-flex h-11 w-11 items-center justify-center rounded-full bg-forest-50"><HeartHandshake className="h-5 w-5 text-forest-700" aria-hidden /></span> How your stay helps</h2>
        <ul className="mt-6 grid gap-4 sm:grid-cols-2">
          {impact.map((i) => (
            <li key={i.label} className="card flex items-center gap-4 p-5">
              <span className="inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-clay-50"><i.icon className="h-6 w-6 text-clay-600" aria-hidden /></span>
              <span className="text-sm font-medium">{i.label}</span>
            </li>
          ))}
        </ul>
        <h2 className="mt-16 text-3xl font-semibold">Our projects</h2>
        <ul className="mt-5 grid gap-2.5 text-ink-soft sm:grid-cols-2">
          {["Employing women","Microfinance","Children sponsorship","Safe water","Light a home (solar)","Agriculture","Goats programme","Building a home","Primary school (new)"].map((t) => <li key={t} className="flex items-center gap-3 rounded-2xl bg-sand-100 px-4 py-3 text-sm font-medium text-ink"><span className="h-2 w-2 shrink-0 rounded-full bg-clay-500" aria-hidden />{t}</li>)}
        </ul>
        <h2 className="mt-16 text-3xl font-semibold">Activities for guests</h2>
        <p className="mt-4 text-lg text-ink-soft">Traditional cooking, basket weaving, pedal sewing, Bakiga dance, a biking community tour and a visit to a woman&apos;s home.</p>
        <div className="mt-14 flex flex-col gap-3 sm:flex-row">
          <Link href="/accommodation" className="btn-primary">See accommodation</Link>
          <Link href="/contact" className="btn-outline">Get in touch</Link>
        </div>
      </section>
    </SiteShell>
  );
}