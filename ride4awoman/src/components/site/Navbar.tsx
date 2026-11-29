"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { Menu, X } from "lucide-react";
import { Logo } from "./Logo";

const links = [
  { href: "/", label: "Home" },
  { href: "/about", label: "About" },
  { href: "/accommodation", label: "Accommodation" },
  { href: "/restaurant", label: "Restaurant" },
  { href: "/gallery", label: "Gallery" },
  { href: "/contact", label: "Contact" },
];

export function Navbar() {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  const active = (href: string) => (href === "/" ? pathname === "/" : pathname.startsWith(href));
  const cls = (href: string) =>
    `text-sm font-medium hover:text-forest-700 ${active(href) ? "text-forest-700 underline decoration-2 underline-offset-8" : "text-ink-soft"}`;

  return (
    <header className="sticky top-0 z-40 border-b border-sand-200 bg-sand-50/90 backdrop-blur">
      <nav aria-label="Main" className="mx-auto flex max-w-6xl items-center justify-between px-4 py-2 sm:px-6">
        <Link href="/" aria-label="Ride 4 a Woman home"><Logo className="h-11 w-auto" /></Link>
        <ul className="hidden items-center gap-6 md:flex">
          {links.map((l) => (
            <li key={l.href}><Link href={l.href} aria-current={active(l.href) ? "page" : undefined} className={cls(l.href)}>{l.label}</Link></li>
          ))}
          <li><Link href="/feedback" className="btn-primary">Feedback</Link></li>
        </ul>
        <button className="rounded-lg p-2 md:hidden" aria-label={open ? "Close menu" : "Open menu"} aria-expanded={open} aria-controls="mobile-menu" onClick={() => setOpen(!open)}>
          {open ? <X /> : <Menu />}
        </button>
      </nav>
      {open && (
        <div id="mobile-menu" className="border-t border-sand-200 bg-sand-50 px-4 pb-4 md:hidden">
          <ul className="flex flex-col py-2">
            {links.map((l) => (
              <li key={l.href}><Link href={l.href} onClick={() => setOpen(false)} className={`block rounded-lg px-2 py-3 text-base font-medium ${active(l.href) ? "text-forest-700" : "text-ink-soft"}`}>{l.label}</Link></li>
            ))}
          </ul>
          <Link href="/feedback" onClick={() => setOpen(false)} className="btn-primary w-full">Give Feedback</Link>
        </div>
      )}
    </header>
  );
}
