import { baseComponentNames } from "@repo/design-system/lib/markdown/names";
import {
  ComparisonTable,
  FitVerdict,
  MarketingCta,
  MarketingHero,
  MarketingSection,
  ProductShowcase,
} from "@/lib/content/renderer/client/marketing";
import type { RendererImplementation } from "@/lib/content/renderer/selection";

/** Marketing Visual Catalog renderers authored in Aksara site pages. */
export const marketingRenderers = [
  {
    name: baseComponentNames.comparisonTable,
    component: ComparisonTable,
  },
  {
    name: baseComponentNames.fitVerdict,
    component: FitVerdict,
  },
  {
    name: baseComponentNames.marketingCta,
    component: MarketingCta,
  },
  {
    name: baseComponentNames.marketingHero,
    component: MarketingHero,
  },
  {
    name: baseComponentNames.marketingSection,
    component: MarketingSection,
  },
  {
    name: baseComponentNames.productShowcase,
    component: ProductShowcase,
  },
] satisfies readonly RendererImplementation[];
