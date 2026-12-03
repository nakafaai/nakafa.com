import type { VariantProps } from "class-variance-authority";
import { cva } from "class-variance-authority";
import type { ReactNode } from "react";

/**
 * Structural rhythm for marketing page heroes across bespoke consumer feature,
 * School capability, and comparison pages. `center` stacks copy over a centred
 * showcase; `split` pairs editorial copy beside a live product card on desktop.
 */
const heroLayoutVariants = cva("mx-auto grid w-full gap-10 px-6", {
  defaultVariants: { layout: "center" },
  variants: {
    layout: {
      center: "max-w-4xl justify-items-center pt-24 pb-16 text-center md:pt-28",
      split:
        "max-w-7xl items-center pt-20 pb-16 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-16 lg:px-10 lg:pt-24",
    },
  },
});

const heroCopyVariants = cva("grid min-w-0 content-center gap-5", {
  defaultVariants: { align: "center" },
  variants: {
    align: {
      center: "justify-items-center text-center",
      start: "justify-items-start text-start",
    },
  },
});

/** Top hero band for bespoke marketing, feature, and comparison pages. */
export function MarketingHero({
  children,
  id = "hero",
  layout,
}: {
  children: ReactNode;
  id?: string;
} & VariantProps<typeof heroLayoutVariants>) {
  return (
    <section
      className="relative isolate flex min-h-(--marketing-screen) scroll-mt-28 items-center overflow-hidden"
      id={id}
    >
      <div className={heroLayoutVariants({ layout })}>{children}</div>
    </section>
  );
}

/** Copy column inside a `MarketingHero`, aligned to match the chosen hero layout. */
export function HeroCopy({
  align,
  children,
}: {
  children: ReactNode;
} & VariantProps<typeof heroCopyVariants>) {
  return <div className={heroCopyVariants({ align })}>{children}</div>;
}

/** Short monospace domain eyebrow above a bespoke hero heading. */
export function HeroEyebrow({ children }: { children: ReactNode }) {
  return (
    <p className="text-muted-foreground font-mono text-xs tracking-wider uppercase">
      {children}
    </p>
  );
}

/** Primary H1 heading of a bespoke marketing page. */
export function HeroTitle({ children }: { children: ReactNode }) {
  return (
    <h1 className="text-[2.25rem] leading-[1.08] tracking-tight text-balance md:text-[3rem] lg:text-[3.5rem]">
      {children}
    </h1>
  );
}

/** Concise lead sentence under a bespoke hero heading. */
export function HeroLead({ children }: { children: ReactNode }) {
  return (
    <p className="text-muted-foreground max-w-xl text-lg text-pretty md:text-xl">
      {children}
    </p>
  );
}

/** Action row for primary and optional secondary hero links. */
export function HeroActions({ children }: { children: ReactNode }) {
  return (
    <div className="flex flex-wrap items-center gap-3 pt-1">{children}</div>
  );
}

/** Container for a bespoke hero's real product widget, artwork, or comparison summary. */
export function HeroMedia({ children }: { children: ReactNode }) {
  return <div className="w-full min-w-0">{children}</div>;
}
