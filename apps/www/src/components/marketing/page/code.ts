import { laterCode } from "@/components/marketing/shared/code";

/**
 * The code of a signed marketing page's view. The splat route serves legal pages
 * too, so the view loads on its own: a legal page never carries the hero, the FAQ
 * and the closing band in its first JavaScript.
 */
export const marketingPageCode = laterCode(() =>
  import("@/components/marketing/page/view").then(
    (module) => module.MarketingPage
  )
);
