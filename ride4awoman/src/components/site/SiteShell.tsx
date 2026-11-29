import { Navbar } from "./Navbar";
import { Footer } from "./Footer";
import { SupportWidget } from "./SupportWidget";

/**
 * Shared frame for every public page. The top of each page is a rounded photo frame that holds the
 * navigation and a hero (the home carousel, or a page banner), followed by the content and footer.
 */
export function SiteShell({ children, hero }: { children: React.ReactNode; hero: React.ReactNode }) {
  return (
    <>
      <div className="bg-sand-50 p-2 sm:p-4">
        <div className="relative isolate overflow-hidden rounded-[1.75rem] bg-forest-900 sm:rounded-[2.25rem]">
          <Navbar />
          {hero}
        </div>
      </div>
      <main id="main">{children}</main>
      <Footer />
      <SupportWidget />
    </>
  );
}

type Photo = { url: string; srcSet?: string; alt: string };

/** Banner at the top of inner pages: a photograph (or a deep green wash) under a soft dark gradient. */
export function PageHeader({ eyebrow, title, intro, image }: { eyebrow: string; title: string; intro?: string; image?: Photo | null }) {
  return (
    <section className="relative flex min-h-[360px] items-end sm:min-h-[420px]">
      {image ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={image.url} srcSet={image.srcSet} sizes="100vw" alt="" aria-hidden className="absolute inset-0 -z-10 h-full w-full object-cover" />
      ) : (
        <div className="absolute inset-0 -z-10 bg-gradient-to-br from-forest-700 via-forest-800 to-forest-900" aria-hidden>
          <div className="absolute -right-24 -top-24 h-96 w-96 rounded-full bg-clay-500/25 blur-3xl" />
          <div className="absolute -bottom-32 left-10 h-80 w-80 rounded-full bg-forest-400/20 blur-3xl" />
        </div>
      )}
      <div className="absolute inset-0 -z-10 bg-gradient-to-t from-forest-900/90 via-forest-900/45 to-forest-900/30" aria-hidden />
      <div className="mx-auto w-full max-w-6xl px-5 pb-12 pt-32 sm:px-8 sm:pb-16">
        <p className="inline-flex items-center rounded-full border border-white/40 bg-white/10 px-3.5 py-1.5 text-xs font-semibold uppercase tracking-[.16em] text-white backdrop-blur">{eyebrow}</p>
        <h1 className="mt-4 max-w-3xl text-4xl font-light leading-[1.1] tracking-tight text-white sm:text-6xl">{title}</h1>
        {intro && <p className="mt-4 max-w-xl text-base text-sand-100/90 sm:text-lg">{intro}</p>}
      </div>
    </section>
  );
}