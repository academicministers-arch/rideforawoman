"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { BedDouble, Pause, Play, UtensilsCrossed } from "lucide-react";

type Slide = { url: string; srcSet?: string; alt: string; width: number | null };

/**
 * Hero with a slow cross-fading photo carousel. Photos are shown in a framed card so that
 * smaller images stay sharp; it respects prefers-reduced-motion (no auto-advance).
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
    <section className="relative overflow-hidden bg-gradient-to-b from-sand-100 to-sand-50" aria-roledescription="carousel" aria-label="Photographs of Ride 4 a Woman">
      <div className="mx-auto grid max-w-6xl items-center gap-10 px-4 py-12 sm:px-6 md:grid-cols-2 md:py-20">
        <div>
          <p className="eyebrow">Ride 4 a Woman · Bwindi, Uganda</p>
          <h1 className="mt-3 text-4xl leading-tight sm:text-5xl">Your Experience Matters to Us</h1>
          <p className="mt-4 max-w-lg text-lg text-ink-soft">Every visit is an opportunity to serve you better. Share your experience and help us create even more welcoming spaces for everyone.</p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <Link href="/feedback/accommodation" className="btn-primary"><BedDouble className="h-4 w-4" /> Accommodation Feedback</Link>
            <Link href="/feedback/restaurant" className="btn-clay"><UtensilsCrossed className="h-4 w-4" /> Restaurant Feedback</Link>
          </div>
        </div>

        {slides.length > 0 && (
          <div className="relative" onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)}>
            <div className="relative aspect-[10/7] overflow-hidden rounded-3xl bg-sand-200 shadow-soft ring-1 ring-sand-300">
              {slides.map((s, n) => (
                // eslint-disable-next-line @next/next/no-img-element
                <img key={s.url} src={s.url} srcSet={s.srcSet} sizes="(min-width:768px) 560px, 100vw" alt={s.alt}
                  loading={n === 0 ? "eager" : "lazy"} fetchPriority={n === 0 ? "high" : "auto"} aria-hidden={n !== i}
                  className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-[1600ms] ease-in-out ${n === i ? "opacity-100" : "opacity-0"}`} />
              ))}
              <div className="pointer-events-none absolute inset-x-0 bottom-0 h-1/4 bg-gradient-to-t from-black/25 to-transparent" />
            </div>
            {slides.length > 1 && (
              <div className="mt-4 flex items-center justify-center gap-3">
                <button type="button" onClick={() => setPaused((p) => !p)} className="rounded-full p-2 text-ink-soft hover:bg-sand-200" aria-label={paused ? "Play slideshow" : "Pause slideshow"}>
                  {paused ? <Play className="h-4 w-4" /> : <Pause className="h-4 w-4" />}
                </button>
                <div className="flex gap-2" role="tablist" aria-label="Choose photo">
                  {slides.map((_, n) => (
                    <button key={n} type="button" role="tab" aria-selected={n === i} aria-label={`Photo ${n + 1} of ${slides.length}`} onClick={() => setI(n)}
                      className={`h-2.5 rounded-full transition-all ${n === i ? "w-7 bg-forest-700" : "w-2.5 bg-sand-300 hover:bg-forest-300"}`} />
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </section>
  );
}
