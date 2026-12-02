// @vitest-environment node

import { beforeEach, describe, expect, it } from "@effect/vitest";
import { Effect } from "effect";
import {
  readTryoutEntryPath,
  readTryoutHubHandler,
  readTryoutHubRoute,
} from "@/components/tryout/route/hub.server";

const mocks = vi.hoisted(() => ({
  getOgUrl: vi.fn(),
  readServerTranslator: vi.fn(),
  readTryoutCountryPage: vi.fn(),
  readTryoutGroupPage: vi.fn(),
  readTryoutHubPage: vi.fn(),
  readTryoutRouteLabels: vi.fn(),
  withExamArtwork: vi.fn(),
}));

vi.mock("@tanstack/react-start/server", () => ({
  getRequest: () => new Request("https://nakafa.com/en/try-out"),
}));
vi.mock("@/components/tryout/catalog/source.server", () => ({
  readTryoutCountryPage: mocks.readTryoutCountryPage,
  readTryoutGroupPage: mocks.readTryoutGroupPage,
  readTryoutHubPage: mocks.readTryoutHubPage,
}));
vi.mock("@/components/tryout/route/catalog.server", () => ({
  withExamArtwork: mocks.withExamArtwork,
}));
vi.mock("@/components/tryout/route/metadata.server", () => ({
  readTryoutRouteLabels: mocks.readTryoutRouteLabels,
}));
vi.mock("@/lib/seo/social", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@/lib/seo/social")>()),
  getOgUrl: mocks.getOgUrl,
}));
vi.mock("@repo/internationalization/src/translator", () => ({
  readServerTranslator: mocks.readServerTranslator,
}));

const INDONESIA = "try-out/indonesia";
const GERMANY = "try-out/germany";
const SNBT_TRACK = "try-out/indonesia/snbt/2027/utbk";
const TKA_GROUP = "try-out/indonesia/tka/sma";
const TKA_MATH = "try-out/indonesia/tka/sma/math";

const HUB = {
  countries: [
    { countryCode: "ID", publicPath: INDONESIA, title: "Indonesia" },
    { countryCode: "DE", publicPath: GERMANY, title: "Germany" },
  ],
  sourceRevision: "2026-10-01",
};

beforeEach(() => {
  vi.clearAllMocks();
  mocks.getOgUrl.mockReturnValue("/en/og/image.png");
  mocks.readTryoutRouteLabels.mockReturnValue(Effect.succeed({ home: "Home" }));
  mocks.readServerTranslator.mockImplementation(
    ({ namespace }: { readonly namespace: string }) =>
      Promise.resolve((key: string) =>
        namespace === "Common" ? "Try out" : `${namespace}.${key}`
      )
  );
  mocks.readTryoutHubPage.mockReturnValue(Effect.succeed(HUB));
  mocks.withExamArtwork.mockImplementation(
    (
      _locale: string,
      _countryKey: string,
      exam: { readonly examKey: string }
    ) =>
      Effect.succeed(
        exam.examKey === "snbt" ? { ...exam, imageSrc: "snbt-card.png" } : exam
      )
  );
  mocks.readTryoutCountryPage.mockImplementation(
    (_locale: string, path: string) => {
      if (path === INDONESIA) {
        return Effect.succeedSome({
          country: {
            countryCode: "ID",
            countryKey: "indonesia",
            description: "Indonesian exams",
            publicPath: INDONESIA,
            title: "Indonesia",
          },
          exams: [
            {
              description: "University entrance test",
              entryPath: SNBT_TRACK,
              examKey: "snbt",
              publicPath: "try-out/indonesia/snbt",
              title: "SNBT",
            },
            {
              entryPath: TKA_GROUP,
              examKey: "tka",
              publicPath: "try-out/indonesia/tka",
              title: "TKA",
            },
          ],
        });
      }
      return Effect.succeedNone;
    }
  );
  mocks.readTryoutGroupPage.mockReturnValue(
    Effect.succeed({
      tracks: [
        {
          description: "Core math",
          publicPath: TKA_MATH,
          title: "Mathematics",
          trackKey: "math",
        },
        {
          publicPath: "try-out/indonesia/tka/sma/english",
          title: "English",
          trackKey: "english",
        },
      ],
    })
  );
});

describe("readTryoutEntryPath", () => {
  it.effect(
    "returns the locale's own country, falling back to the catalog's first or null",
    () =>
      Effect.gen(function* () {
        expect(yield* readTryoutEntryPath("de")).toBe(GERMANY);
        expect(yield* readTryoutEntryPath("en")).toBe(INDONESIA);
        mocks.readTryoutHubPage.mockReturnValueOnce(
          Effect.succeed({ countries: [], sourceRevision: null })
        );
        expect(yield* readTryoutEntryPath("en")).toBeNull();
      })
  );
});

describe("readTryoutHubRoute", () => {
  it.effect(
    "builds the catalog hub with countries, exams, multi-track subjects, and CollectionPage items",
    () =>
      Effect.gen(function* () {
        const route = yield* readTryoutHubRoute("en");

        expect(route.kind).toBe("found");
        expect(route.title).toBe("Try out");
        expect(route.countries).toHaveLength(1);
        expect(route.countries[0]?.exams).toMatchObject([
          { examKey: "snbt", imageSrc: "snbt-card.png", tracks: [] },
          {
            examKey: "tka",
            tracks: [
              { publicPath: TKA_MATH, title: "Mathematics" },
              {
                publicPath: "try-out/indonesia/tka/sma/english",
                title: "English",
              },
            ],
          },
        ]);
        expect(route.head).toEqual({
          breadcrumbs: [
            {
              "@type": "ListItem",
              item: "https://nakafa.com/en",
              name: "Home",
              position: 1,
            },
            {
              "@type": "ListItem",
              item: "https://nakafa.com/en/try-out",
              name: "Try out",
              position: 2,
            },
          ],
          canonicalPath: "/en/try-out",
          description: "Tryouts.metadata-description",
          image: "/en/og/image.png",
          items: [
            {
              description: "Indonesian exams",
              name: "Indonesia",
              url: "https://nakafa.com/en/try-out/indonesia",
            },
            {
              description: "University entrance test",
              name: "SNBT",
              url: "https://nakafa.com/en/try-out/indonesia/snbt/2027/utbk",
            },
            {
              name: "TKA",
              url: "https://nakafa.com/en/try-out/indonesia/tka/sma",
            },
            {
              description: "Core math",
              name: "TKA Mathematics",
              url: "https://nakafa.com/en/try-out/indonesia/tka/sma/math",
            },
            {
              name: "TKA English",
              url: "https://nakafa.com/en/try-out/indonesia/tka/sma/english",
            },
          ],
          title: "Try out",
        });
        expect(mocks.readTryoutGroupPage).toHaveBeenCalledExactlyOnceWith(
          "en",
          TKA_GROUP
        );
      })
  );

  it.effect(
    "handles a missing group page and countries without descriptions cleanly",
    () =>
      Effect.gen(function* () {
        mocks.readTryoutCountryPage.mockReturnValueOnce(
          Effect.succeedSome({
            country: {
              countryCode: "ID",
              countryKey: "indonesia",
              publicPath: INDONESIA,
              title: "Indonesia",
            },
            exams: [
              {
                entryPath: TKA_GROUP,
                examKey: "tka",
                publicPath: "try-out/indonesia/tka",
                title: "TKA",
              },
            ],
          })
        );
        mocks.readTryoutGroupPage.mockReturnValueOnce(Effect.succeed(null));

        const route = yield* readTryoutHubRoute("en");
        expect(route.countries[0]?.exams[0]?.tracks).toEqual([]);
        expect(route.head.items[0]).toEqual({
          name: "Indonesia",
          url: "https://nakafa.com/en/try-out/indonesia",
        });
      })
  );

  it("answers the hub route through its server handler", async () => {
    const result = await readTryoutHubHandler({ data: { locale: "en" } });
    expect(result.kind).toBe("found");
    expect(result.head.canonicalPath).toBe("/en/try-out");
  });
});
