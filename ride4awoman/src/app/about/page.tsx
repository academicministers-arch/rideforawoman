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
    <SiteShell>
      <PageHeader eyebrow="About us" title="A women-focused lodge and restaurant in Bwindi" intro="Ride 4 a Woman is a guesthouse and restaurant close to Bwindi's gorilla trekking headquarters in Uganda." />
      <section className="mx-auto max-w-3xl px-4 py-14 sm:px-6">
        <div className="space-y-4 text-ink-soft">
          <p>Ride 4 a Woman is a Ugandan non-governmental organisation based in Bwindi, next to Bwindi Impenetrable Forest National Park. It supports women facing poverty, HIV, domestic violence, single motherhood, widowhood and lack of schooling. Around 60 women come every day to work and find a safe place and support.</p>
          <p>We offer an authentic Ugandan experience: a warm welcome, local food and a peaceful setting beside the river and forest.</p>
          <p>The income from our guests supports the women and families of Bwindi. When you stay or dine with us, you are giving back to the whole community.</p>
        </div>
        <h2 className="mt-12 flex items-center gap-2 text-2xl"><HeartHandshake className="h-6 w-6 text-forest-600" /> How your stay helps</h2>
        <ul className="mt-6 grid gap-4 sm:grid-cols-2">
          {impact.map((i) => (
            <li key={i.label} className="card flex items-center gap-4 p-5">
              <i.icon className="h-7 w-7 shrink-0 text-clay-500" />
              <span className="text-sm font-medium">{i.label}</span>
            </li>
          ))}
        </ul>
        <h2 className="mt-12 text-2xl">Our projects</h2>
        <ul className="mt-4 grid gap-2 text-ink-soft sm:grid-cols-2">
          {["Employing women","Microfinance","Children sponsorship","Safe water","Light a home (solar)","Agriculture","Goats programme","Building a home","Primary school (new)"].map((t) => <li key={t}>• {t}</li>)}
        </ul>
        <h2 className="mt-12 text-2xl">Activities for guests</h2>
        <p className="mt-3 text-ink-soft">Traditional cooking, basket weaving, pedal sewing, Bakiga dance, a biking community tour and a visit to a woman&apos;s home.</p>
        <div className="mt-12 flex flex-col gap-3 sm:flex-row">
          <Link href="/accommodation" className="btn-primary">See accommodation</Link>
          <Link href="/contact" className="btn-outline">Get in touch</Link>
        </div>
      </section>
    </SiteShell>
  );
}
