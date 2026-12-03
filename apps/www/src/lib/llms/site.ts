import "@tanstack/react-start/server-only";

import { loadLocaleMessages } from "@repo/internationalization/src/messages";
import { Array as Arr, Effect } from "effect";
import type { Locale } from "use-intl";
import { readPublishedPageCatalog } from "@/lib/content/page/catalog";
import { buildSiteLlmsEntries } from "@/lib/llms/entries";
import { COMPARE_SLUGS } from "@/lib/marketing/compare";
import {
  CONSUMER_FEATURE_SLUGS,
  SCHOOL_CAPABILITY_SLUGS,
} from "@/lib/marketing/features";

/** Reads site entries from the active signed Page catalog. */
export const readSiteLlmsEntries = Effect.fn("www.llms.site.entries")(
  function* (locale: Locale) {
    const [catalog, messages] = yield* Effect.all([
      readPublishedPageCatalog(),
      Effect.promise(() => loadLocaleMessages(locale)),
    ]);
    return buildSiteLlmsEntries(locale, catalog.projections, [
      {
        description: messages.PricingPage["metadata-description"],
        route: "/pricing",
        title: messages.Common.pricing,
      },
      {
        description: messages.SchoolSite["metadata-description"],
        route: "/school",
        title: messages.SchoolSite["metadata-title"],
      },
      {
        description: messages.SchoolSite["pricing-metadata-description"],
        route: "/school/pricing",
        title: messages.SchoolSite["pricing-metadata-title"],
      },
      ...Arr.map(CONSUMER_FEATURE_SLUGS, (slug) => ({
        description: messages.Features[slug]["metadata-description"],
        route: `/features/${slug}`,
        title: messages.Features[slug]["metadata-title"],
      })),
      ...Arr.map(SCHOOL_CAPABILITY_SLUGS, (slug) => ({
        description: messages.SchoolPages[slug]["metadata-description"],
        route: `/school/${slug}`,
        title: messages.SchoolPages[slug]["metadata-title"],
      })),
      ...Arr.map(COMPARE_SLUGS, (slug) => ({
        description: messages.Compare[slug]["metadata-description"],
        route: `/compare/${slug}`,
        title: messages.Compare[slug]["metadata-title"],
      })),
    ]);
  }
);
