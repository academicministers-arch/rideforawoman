import Link from "next/link";
import { Mail, MapPin, Phone } from "lucide-react";
import { CONTACT } from "@/lib/contact";
import { Logo } from "./Logo";

const linkCls = "inline-block py-0.5 text-sand-200/90 transition hover:text-white";

/** Footer: a deep green rounded panel that echoes the photo frame at the top of each page. */
export function Footer() {
  return (
    <footer className="bg-sand-50 p-2 pt-0 sm:p-4 sm:pt-0">
      <div className="overflow-hidden rounded-[1.75rem] bg-forest-900 text-sand-100 sm:rounded-[2.25rem]">
        <div className="mx-auto grid max-w-6xl gap-10 px-6 py-14 sm:px-8 md:grid-cols-[1.4fr_1fr_1.3fr_1fr]">
          <div>
            <span className="inline-block rounded-2xl bg-sand-50 p-2"><Logo className="h-12 w-auto" /></span>
            <p className="mt-5 max-w-xs text-sm text-sand-200/85">A women-focused lodge and restaurant in Bwindi. Every stay supports the women and families of the community.</p>
            <Link href="/feedback" className="btn mt-6 bg-clay-500 text-white hover:bg-clay-400">Share your feedback</Link>
          </div>
          <nav aria-label="Footer" className="text-sm">
            <p className="font-semibold text-white">Explore</p>
            <ul className="mt-3 space-y-1.5">
              <li><Link className={linkCls} href="/about">About</Link></li>
              <li><Link className={linkCls} href="/accommodation">Accommodation</Link></li>
              <li><Link className={linkCls} href="/restaurant">Restaurant</Link></li>
              <li><Link className={linkCls} href="/gallery">Gallery</Link></li>
              <li><Link className={linkCls} href="/feedback">Feedback</Link></li>
              <li><Link className={linkCls} href="/contact">Contact</Link></li>
            </ul>
          </nav>
          <address className="space-y-3 text-sm not-italic text-sand-200/90">
            <p className="font-semibold text-white">Visit and contact</p>
            <p className="flex gap-2.5"><MapPin className="mt-0.5 h-4 w-4 shrink-0 text-clay-300" aria-hidden /> <span>{CONTACT.postal}<br />{CONTACT.location}</span></p>
            <p className="flex gap-2.5"><Phone className="mt-0.5 h-4 w-4 shrink-0 text-clay-300" aria-hidden /> <span><a href={CONTACT.telUrl} className="hover:text-white hover:underline">{CONTACT.whatsappInternational}</a> · {CONTACT.secondPhone}</span></p>
            <p className="flex gap-2.5"><Mail className="mt-0.5 h-4 w-4 shrink-0 text-clay-300" aria-hidden /> <a href={`mailto:${CONTACT.email}`} className="break-all hover:text-white hover:underline">{CONTACT.email}</a></p>
          </address>
          <div className="text-sm">
            <p className="font-semibold text-white">Follow us</p>
            <ul className="mt-3 space-y-1.5">
              <li><a className={linkCls} href={CONTACT.instagram} target="_blank" rel="noopener noreferrer">Instagram</a></li>
              <li><a className={linkCls} href={CONTACT.x} target="_blank" rel="noopener noreferrer">X (Twitter)</a></li>
              <li><a className={linkCls} href={CONTACT.linkedin} target="_blank" rel="noopener noreferrer">LinkedIn</a></li>
              <li><a className={linkCls} href={CONTACT.tripAdvisor} target="_blank" rel="noopener noreferrer">Review us on TripAdvisor</a></li>
              <li><a className={linkCls} href={CONTACT.website} target="_blank" rel="noopener noreferrer">ride4awoman.org</a></li>
            </ul>
          </div>
        </div>
        <div className="border-t border-white/10 px-6 py-5 text-center text-xs text-sand-200/70">
          © {new Date().getFullYear()} Ride 4 a Woman. <Link href="/privacy" className="underline hover:text-white">Privacy</Link>
        </div>
      </div>
    </footer>
  );
}