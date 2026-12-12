import type { ReactNode } from "react";

/**
 * Centered top hero band for marketing pages. Every Nakafa marketing hero stays
 * centered (`max-w-3xl`) with one headline, one calm lead, actions, and Nina below.
 */
export function MarketingHero({
  children,
  id = "hero",
}: {
  children: ReactNode;
  id?: string;
}) {
  return (
    <section
      className="relative isolate flex min-h-(--marketing-screen) scroll-mt-28 items-center overflow-hidden"
      id={id}
    >
      <div className="mx-auto grid w-full max-w-3xl justify-items-center gap-6 px-6 pt-28 pb-16 text-center md:pt-24">
        {children}
      </div>
    </section>
  );
}

/** Centered copy stack inside a `MarketingHero`. */
export function HeroCopy({ children }: { children: ReactNode }) {
  return (
    <div className="grid min-w-0 content-center justify-items-center gap-5 text-center">
      {children}
    </div>
  );
}

/** Primary H1 heading of a marketing page. */
export function HeroTitle({ children }: { children: ReactNode }) {
  return (
    <h1 className="text-[2.5rem] leading-[1.05] tracking-tight text-balance md:text-[3rem] lg:text-[4rem]">
      {children}
    </h1>
  );
}

/** Concise lead sentence under a marketing hero heading. */
export function HeroLead({ children }: { children: ReactNode }) {
  return (
    <p className="text-muted-foreground max-w-md text-lg text-pretty md:text-xl">
      {children}
    </p>
  );
}

/** Action row for primary and optional secondary hero links. */
export function HeroActions({ children }: { children: ReactNode }) {
  return (
    <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
      {children}
    </div>
  );
}
