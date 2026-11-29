"use client";
import { useEffect, useRef, useState } from "react";

/**
 * Shows /public/logo.png (the official logo) when it exists.
 * Until that file is added it falls back to a plain text wordmark, never an invented logo.
 */
export function Logo({ className = "h-11 w-auto", compact = false }: { className?: string; compact?: boolean }) {
  const [missing, setMissing] = useState(false);
  const ref = useRef<HTMLImageElement>(null);
  // The image can fail before React hydrates, so onError alone is not enough.
  useEffect(() => { const i = ref.current; if (i && i.complete && i.naturalWidth === 0) setMissing(true); }, []);
  if (missing) {
    if (compact) return <span aria-label="Ride 4 a Woman" className="font-display text-sm font-bold leading-none text-forest-800">R4W</span>;
    return <span className="inline-flex flex-col leading-none"><span className="font-display text-xl font-semibold text-forest-800">Ride 4 a Woman</span><span className="mt-1 text-[10px] uppercase tracking-[.2em] text-clay-600">Bwindi · Uganda</span></span>;
  }
  // eslint-disable-next-line @next/next/no-img-element
  return <img ref={ref} src="/logo.png" alt="Ride 4 a Woman" className={`${className} rounded-lg`} onError={() => setMissing(true)} />;
}
