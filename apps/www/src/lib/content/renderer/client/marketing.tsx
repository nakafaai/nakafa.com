"use client";

import { lazy } from "@repo/design-system/lib/lazy";
import { withHydrationBoundary } from "@/lib/content/renderer/client/boundary";

export const ProductShowcase = withHydrationBoundary(
  lazy(() =>
    import("@/components/marketing/page/showcase").then((module) => ({
      default: module.ProductShowcase,
    }))
  )
);
