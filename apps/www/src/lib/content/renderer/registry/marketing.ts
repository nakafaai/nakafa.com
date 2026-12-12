import { baseComponentNames } from "@repo/design-system/lib/markdown/names";
import { ProductShowcase } from "@/lib/content/renderer/client/marketing";
import type { RendererImplementation } from "@/lib/content/renderer/selection";

/**
 * The one marketing component, a live product widget. Everything else on a
 * marketing page is plain MDX that the design system draws. Aksara's compiler
 * keeps it to marketing site pages.
 */
export const marketingRenderers = [
  {
    name: baseComponentNames.productShowcase,
    component: ProductShowcase,
  },
] satisfies readonly RendererImplementation[];
