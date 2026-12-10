"use client";

import { lazy } from "@repo/design-system/lib/lazy";
import { withHydrationBoundary } from "@/lib/content/renderer/client/boundary";

export const ComparisonTable = withHydrationBoundary(
  lazy(() =>
    import("@/components/marketing/page/table").then((module) => ({
      default: module.ComparisonTable,
    }))
  )
);

export const FitVerdict = withHydrationBoundary(
  lazy(() =>
    import("@/components/marketing/page/verdict").then((module) => ({
      default: module.FitVerdict,
    }))
  )
);

export const MarketingCta = withHydrationBoundary(
  lazy(() =>
    import("@/components/marketing/page/cta").then((module) => ({
      default: module.MarketingPageCta,
    }))
  )
);

export const MarketingHero = withHydrationBoundary(
  lazy(() =>
    import("@/components/marketing/page/hero").then((module) => ({
      default: module.MarketingPageHero,
    }))
  )
);

export const MarketingSection = withHydrationBoundary(
  lazy(() =>
    import("@/components/marketing/page/section").then((module) => ({
      default: module.MarketingPageSection,
    }))
  )
);

export const ProductShowcase = withHydrationBoundary(
  lazy(() =>
    import("@/components/marketing/page/showcase").then((module) => ({
      default: module.ProductShowcase,
    }))
  )
);
