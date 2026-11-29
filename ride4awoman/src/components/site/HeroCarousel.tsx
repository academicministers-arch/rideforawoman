"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { ArrowRight, BedDouble, ChevronRight, Pause, Play, UtensilsCrossed } from "lucide-react";

type Slide = { url: string; srcSet?: string; alt: string; width: number | null };

/**
 * Full-frame hero: the property photographs cross-fade slowly behind a warm dark wash, with a large
 * headline, a booking-style action bar and a small notch holding the slideshow controls.
 * It respects prefers-reduced-motion (no auto-advance) and pauses on hover.
 */
export function HeroCarousel({ slides }: { slides: Slide[] }) {
  const [i, setI] = useState(0);
  const [paused, setPaused] = useState(false);
  const [reduced, setReduced] = useState(false);
  const timer = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReduced(mq.matches);
    const on = () => setReduced(mq.matches);
    mq.addEventListener("change", on);
    return () => mq.removeEventListener("change", on);
  }, []);

  useEffect(() => {
    if (timer.current) clearInterval(timer.current);
    if (slides.length < 2 || paused || reduced) return;
    timer.current = setInterval(() => setI((n) => (n + 1) % slides.length), 6500);
    return () => { if (timer.current) clearInterval(timer.current); };
  }, [slides.length, paused, reduced]);

  return (
    <section className="relative flex min-h-[640px] flex-col justify-center sm:min-h-[700px] lg:min-h-[calc(100dvh-2rem)]" aria-roledescription="carousel" aria-label="Photographs of Ride 4 a Woman"
      onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)}>
      <div className="absolute inset-0 -z-10 bg-gradient-to-br from-forest-700 to-forest-900" aria-hidden />
      {slides.map((s, n) => (
        // eslint-disable-next-line @next/next/no-img-element
        <img key={s.url} src={s.url} srcSet={s.srcSet} sizes="100vw" alt={s.alt}
          loading={n === 0 ? "eager" : "lazy"} fetchPriority={n === 0 ? "high" : "auto"} aria-hidden={n !== i}
          className={`absolute inset-0 -z-10 h-full w-full object-cover transition-opacity duration-[1600ms] ease-in-out ${n === i ? "opacity-100" : "opacity-0"}`} />
      ))}
      {/* warm dark wash keeps the headline readable on any photo */}
      <div className="absolute inset-0 -z-10 bg-gradient-to-b from-forest-900/70 via-forest-900/30 to-forest-900/75" aria-hidden />
      <div className="absolute inset-0 -z-10 bg-gradient-to-r from-ink/50 via-transparent to-transparent" aria-hidden />

      <div className="mx-auto w-full max-w-6xl px-5 pb-28 pt-32 sm:px-8 lg:pt-28">
        <p className="inline-flex items-center rounded-full border border-white/40 bg-white/10 px-3.5 py-1.5 text-xs font-semibold uppercase tracking-[.16em] text-white backdrop-blur">Ride 4 a Woman · Bwindi, Uganda</p>
        <h1 className="mt-5 max-w-3xl text-5xl font-light leading-[1.05] tracking-tight text-white sm:text-6xl lg:text-7xl">
          Your Experience <span className="text-sand-200/90">Matters to Us</span>
        </h1>
        <p className="mt-5 max-w-xl text-base text-sand-100/90 sm:text-lg">Every visit is an opportunity to serve you better. Share your experience and help us create even more welcoming spaces for everyone.</p>

        {/* booking-style action bar */}
        <div className="mt-9 flex max-w-3xl flex-col gap-2 rounded-[1.75rem] border border-white/15 bg-ink/55 p-2 shadow-2xl backdrop-blur-md sm:flex-row sm:items-stretch sm:rounded-full">
          <Link href="/feedback/accommodation" className="group flex flex-1 items-center gap-3 rounded-full px-4 py-3 text-white transition hover:bg-white/10 sm:px-5">
            <BedDouble className="h-5 w-5 shrink-0 text-sand-200" aria-hidden />
            <span className="min-w-0 text-left"><span className="block text-sm font-semibold leading-tight">Accommodation Feedback</span><span className="block text-xs text-sand-200/80">Rate your stay</span></span>
            <ChevronRight className="ml-auto h-4 w-4 shrink-0 opacity-60 transition group-hover:translate-x-0.5" aria-hidden />
          </Link>
          <span className="hidden w-px self-stretch bg-white/15 sm:block" aria-hidden />
          <Link href="/feedback/restaurant" className="group flex flex-1 items-center gap-3 rounded-full px-4 py-3 text-white transition hover:bg-white/10 sm:px-5">
            <UtensilsCrossed className="h-5 w-5 shrink-0 text-sand-200" aria-hidden />
            <span className="min-w-0 text-left"><span className="block text-sm font-semibold leading-tight">Restaurant Feedback</span><span className="block text-xs text-sand-200/80">Rate your meal</span></span>
            <ChevronRight className="ml-auto h-4 w-4 shrink-0 opacity-60 transition group-hover:translate-x-0.5" aria-hidden />
          </Link>
          <Link href="/feedback" className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-clay-500 px-7 text-sm font-semibold text-white transition hover:bg-clay-400 focus-visible:outline">
            Share feedback <ArrowRight className="h-4 w-4" aria-hidden />
          </Link>
        </div>
      </div>

      <p className="absolute bottom-24 right-6 hidden max-w-[17rem] text-sm text-white/90 lg:block xl:right-10">
        A women-focused guesthouse and restaurant beside Bwindi Impenetrable Forest. Every stay supports the women and families of the community.
        <span className="mt-2 block text-xs text-sand-200/80">Come and feel at home.</span>
      </p>

      {slides.length > 1 && (
        <div className="notch-bottom absolute bottom-0 left-1/2 flex -translate-x-1/2 items-center gap-3 rounded-t-[1.75rem] px-6 pb-3 pt-3.5">
          <button type="button" onClick={() => setPaused((p) => !p)} className="rounded-full p-1.5 text-ink-soft hover:bg-sand-200" aria-label={paused ? "Play slideshow" : "Pause slideshow"}>
            {paused ? <Play className="h-3.5 w-3.5" /> : <Pause className="h-3.5 w-3.5" />}
          </button>
          <div className="flex items-center gap-2" role="tablist" aria-label="Choose photo">
            {slides.map((_, n) => (
              <button key={n} type="button" role="tab" aria-selected={n === i} aria-label={`Photo ${n + 1} of ${slides.length}`} onClick={() => setI(n)}
                className={`h-2 rounded-full transition-all ${n === i ? "w-6 bg-forest-800" : "w-2 bg-sand-300 hover:bg-forest-300"}`} />
            ))}
          </div>
        </div>
      )}
    </section>
  );
}