"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { Menu, MessageSquare, X } from "lucide-react";
import { Logo } from "./Logo";
import { cn } from "@/lib/utils";

const links = [
  { href: "/", label: "Home" },
  { href: "/about", label: "About" },
  { href: "/accommodation", label: "Accommodation" },
  { href: "/restaurant", label: "Restaurant" },
  { href: "/gallery", label: "Gallery" },
  { href: "/contact", label: "Contact" },
];

/**
 * Top navigation. Inside the photo frame it is a light tab hanging from the top edge (logo on the left,
 * feedback button on the right). Once the visitor scrolls past the frame, a compact floating pill keeps
 * the links within reach. On phones both collapse into one menu button.
 */
export function Navbar() {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const pathname = usePathname();
  const active = (href: string) => (href === "/" ? pathname === "/" : pathname.startsWith(href));

  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 520);
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);
  useEffect(() => { setOpen(false); }, [pathname]);
  useEffect(() => {
    if (!open) return;
    const esc = (e: KeyboardEvent) => { if (e.key === "Escape") setOpen(false); };
    document.addEventListener("keydown", esc);
    return () => document.removeEventListener("keydown", esc);
  }, [open]);

  const menuBtn = "inline-flex h-11 w-11 items-center justify-center rounded-full bg-sand-50 text-ink shadow-lg ring-1 ring-black/5 transition hover:bg-white focus-visible:outline md:hidden";

  return (
    <>
      <nav aria-label="Main" className="absolute inset-x-0 top-0 z-30">
        <div className="flex items-start justify-between px-4 pt-4 sm:px-6 sm:pt-5">
          <Link href="/" aria-label="Ride 4 a Woman home" className="rounded-2xl bg-sand-50/95 p-1.5 shadow-lg ring-1 ring-black/5 backdrop-blur"><Logo className="h-9 w-auto sm:h-10" /></Link>

          <Link href="/feedback" className="hidden h-11 items-center gap-2 rounded-full border border-white/70 bg-white/10 px-5 text-sm font-semibold text-white backdrop-blur transition hover:bg-white hover:text-ink focus-visible:outline md:inline-flex">
            <MessageSquare className="h-4 w-4" aria-hidden /> Give feedback
          </Link>
          <button type="button" className={menuBtn} aria-label={open ? "Close menu" : "Open menu"} aria-expanded={open} aria-controls="mobile-menu" onClick={() => setOpen((o) => !o)}>
            {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>

        <ul className="notch-top absolute left-1/2 top-0 hidden -translate-x-1/2 items-center gap-1 rounded-b-[1.75rem] px-6 pb-3.5 pt-3 md:flex">
          {links.map((l) => (
            <li key={l.href}>
              <Link href={l.href} aria-current={active(l.href) ? "page" : undefined}
                className={cn("relative inline-flex h-9 items-center rounded-full px-3.5 text-[13px] font-semibold transition focus-visible:outline", active(l.href) ? "text-forest-800" : "text-ink-soft hover:text-ink")}>
                {l.label}
                {active(l.href) && <span className="absolute bottom-0.5 left-1/2 h-1 w-1 -translate-x-1/2 rounded-full bg-clay-500" aria-hidden />}
              </Link>
            </li>
          ))}
        </ul>
      </nav>

      {/* Compact floating bar after scrolling */}
      <div className={cn("fixed inset-x-0 top-3 z-40 hidden justify-center transition duration-300 md:flex", scrolled ? "translate-y-0 opacity-100" : "pointer-events-none -translate-y-4 opacity-0")} aria-hidden={!scrolled}>
        <ul className="flex items-center gap-1 rounded-full border border-sand-200 bg-sand-50/90 p-1.5 shadow-lg backdrop-blur">
          {links.map((l) => (
            <li key={l.href}>
              <Link href={l.href} tabIndex={scrolled ? 0 : -1} className={cn("inline-flex h-9 items-center rounded-full px-3.5 text-[13px] font-semibold transition", active(l.href) ? "bg-forest-900 text-white" : "text-ink-soft hover:bg-sand-100")}>{l.label}</Link>
            </li>
          ))}
          <li><Link href="/feedback" tabIndex={scrolled ? 0 : -1} className="ml-1 inline-flex h-9 items-center rounded-full bg-clay-600 px-4 text-[13px] font-semibold text-white transition hover:bg-clay-700">Feedback</Link></li>
        </ul>
      </div>
      <div className={cn("fixed right-3 top-3 z-40 transition duration-300 md:hidden", scrolled && !open ? "translate-y-0 opacity-100" : "pointer-events-none -translate-y-4 opacity-0")}>
        <button type="button" className={menuBtn} aria-label="Open menu" tabIndex={scrolled ? 0 : -1} onClick={() => setOpen(true)}><Menu className="h-5 w-5" /></button>
      </div>

      {open && (
        <div className="fixed inset-0 z-50 md:hidden" role="dialog" aria-modal="true" aria-label="Menu">
          <div className="absolute inset-0 bg-ink/60 backdrop-blur-sm" onClick={() => setOpen(false)} />
          <div id="mobile-menu" className="absolute inset-x-3 top-3 animate-sheet rounded-[2rem] bg-sand-50 p-4 shadow-2xl">
            <div className="flex items-center justify-between pb-2"><Logo className="h-9 w-auto" /><button type="button" onClick={() => setOpen(false)} aria-label="Close menu" className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-sand-200 bg-white"><X className="h-5 w-5" /></button></div>
            <ul className="flex flex-col py-1">
              {links.map((l) => (
                <li key={l.href}><Link href={l.href} aria-current={active(l.href) ? "page" : undefined} className={cn("flex items-center justify-between rounded-2xl px-4 py-3 text-base font-semibold", active(l.href) ? "bg-forest-900 text-white" : "text-ink-soft hover:bg-sand-100")}>{l.label}</Link></li>
              ))}
            </ul>
            <Link href="/feedback" className="btn-clay mt-2 w-full">Give feedback</Link>
          </div>
        </div>
      )}
    </>
  );
}