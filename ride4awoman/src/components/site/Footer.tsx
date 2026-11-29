import Link from "next/link";
import { Mail, MapPin, Phone } from "lucide-react";
import { CONTACT } from "@/lib/contact";
import { Logo } from "./Logo";

export function Footer() {
  return (
    <footer className="border-t border-sand-200 bg-sand-100">
      <div className="mx-auto grid max-w-6xl gap-10 px-4 py-12 sm:px-6 md:grid-cols-4">
        <div>
          <Logo className="h-14 w-auto" />
          <p className="mt-4 max-w-xs text-sm text-ink-mute">A women-focused lodge and restaurant in Bwindi. Every stay supports the women and families of the community.</p>
        </div>
        <nav aria-label="Footer" className="text-sm text-ink-soft">
          <p className="font-medium text-ink">Explore</p>
          <ul className="mt-3 space-y-2">
            <li><Link className="hover:underline" href="/about">About</Link></li>
            <li><Link className="hover:underline" href="/accommodation">Accommodation</Link></li>
            <li><Link className="hover:underline" href="/restaurant">Restaurant</Link></li>
            <li><Link className="hover:underline" href="/gallery">Gallery</Link></li>
            <li><Link className="hover:underline" href="/feedback">Feedback</Link></li>
            <li><Link className="hover:underline" href="/contact">Contact</Link></li>
          </ul>
        </nav>
        <address className="space-y-3 text-sm not-italic text-ink-soft">
          <p className="flex gap-2"><MapPin className="mt-0.5 h-4 w-4 shrink-0" /> {CONTACT.postal}<br />{CONTACT.location}</p>
          <p className="flex gap-2"><Phone className="mt-0.5 h-4 w-4 shrink-0" /> <a href={CONTACT.telUrl} className="hover:underline">{CONTACT.whatsappInternational}</a> · {CONTACT.secondPhone}</p>
          <p className="flex gap-2"><Mail className="mt-0.5 h-4 w-4 shrink-0" /> <a href={`mailto:${CONTACT.email}`} className="hover:underline">{CONTACT.email}</a></p>
        </address>
        <div className="text-sm text-ink-soft">
          <p className="font-medium text-ink">Follow us</p>
          <ul className="mt-3 space-y-2">
            <li><a className="hover:underline" href={CONTACT.instagram} target="_blank" rel="noopener noreferrer">Instagram</a></li>
            <li><a className="hover:underline" href={CONTACT.x} target="_blank" rel="noopener noreferrer">X (Twitter)</a></li>
            <li><a className="hover:underline" href={CONTACT.linkedin} target="_blank" rel="noopener noreferrer">LinkedIn</a></li>
            <li><a className="hover:underline" href={CONTACT.tripAdvisor} target="_blank" rel="noopener noreferrer">Review us on TripAdvisor</a></li>
            <li><a className="hover:underline" href={CONTACT.website} target="_blank" rel="noopener noreferrer">ride4awoman.org</a></li>
          </ul>
        </div>
      </div>
      <div className="border-t border-sand-200 py-4 text-center text-xs text-ink-mute">
        © {new Date().getFullYear()} Ride 4 a Woman. <Link href="/privacy" className="underline">Privacy</Link>
      </div>
    </footer>
  );
}
