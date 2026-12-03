// @vitest-environment node

import { beforeEach, describe, expect, it } from "@effect/vitest";
import en from "@repo/internationalization/dictionaries/en.json" with {
  type: "json",
};
import { Array as Arr, Effect } from "effect";
import { buildSiteLlmsEntries } from "@/lib/llms/entries";
import { readSiteLlmsEntries } from "@/lib/llms/site";
import { COMPARE_SLUGS } from "@/lib/marketing/compare";
import {
  CONSUMER_FEATURE_SLUGS,
  SCHOOL_CAPABILITY_SLUGS,
} from "@/lib/marketing/features";
import { testPageProjection } from "@/test/published/page";

const catalogMock = vi.hoisted(() => vi.fn());

vi.mock("@/lib/content/page/catalog", () => ({
  readPublishedPageCatalog: catalogMock,
}));

beforeEach(() => {
  catalogMock.mockReset().mockReturnValue(
    Effect.succeed({
      activeReleaseId: "release-pages",
      projections: [testPageProjection],
    })
  );
});

describe("site llms entries", () => {
  it.effect("reads site routes from the active signed Page catalog", () =>
    Effect.gen(function* () {
      const entries = yield* readSiteLlmsEntries("en");
      expect(entries).toEqual(
        buildSiteLlmsEntries(
          "en",
          [testPageProjection],
          [
            {
              description:
                "Compare Nakafa Free and Pro for learning materials, practice questions, Nina AI tutoring, and online try outs.",
              route: "/pricing",
              title: "Pricing",
            },
            {
              description: en.SchoolSite["metadata-description"],
              route: "/school",
              title: en.SchoolSite["metadata-title"],
            },
            {
              description: en.SchoolSite["pricing-metadata-description"],
              route: "/school/pricing",
              title: en.SchoolSite["pricing-metadata-title"],
            },
            ...Arr.map(CONSUMER_FEATURE_SLUGS, (slug) => ({
              description: en.Features[slug]["metadata-description"],
              route: `/features/${slug}`,
              title: en.Features[slug]["metadata-title"],
            })),
            ...Arr.map(SCHOOL_CAPABILITY_SLUGS, (slug) => ({
              description: en.SchoolPages[slug]["metadata-description"],
              route: `/school/${slug}`,
              title: en.SchoolPages[slug]["metadata-title"],
            })),
            ...Arr.map(COMPARE_SLUGS, (slug) => ({
              description: en.Compare[slug]["metadata-description"],
              route: `/compare/${slug}`,
              title: en.Compare[slug]["metadata-title"],
            })),
          ]
        )
      );
      expect(catalogMock).toHaveBeenCalledOnce();
    })
  );
});
