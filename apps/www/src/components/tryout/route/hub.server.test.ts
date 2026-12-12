// @vitest-environment node

import { beforeEach, describe, expect, it } from "@effect/vitest";
import { Array as Arr, Effect } from "effect";
import {
  readTryoutEntryPath,
  readTryoutHubHandler,
  readTryoutHubRoute,
} from "@/components/tryout/route/hub.server";

const mocks = vi.hoisted(() => ({
  readServerTranslator: vi.fn(),
  readTryoutHubPage: vi.fn(),
  readTryoutRouteLabels: vi.fn(),
}));

vi.mock("@tanstack/react-start/server", () => ({
  getRequest: () => new Request("https://nakafa.com/en/try-out"),
}));
vi.mock("@/components/tryout/catalog/source.server", () => ({
  readTryoutHubPage: mocks.readTryoutHubPage,
}));
vi.mock("@/components/tryout/route/metadata.server", () => ({
  readTryoutRouteLabels: mocks.readTryoutRouteLabels,
}));
vi.mock("@repo/internationalization/src/translator", () => ({
  readServerTranslator: mocks.readServerTranslator,
}));

const INDONESIA = "try-out/indonesia";
const GERMANY = "try-out/germany";
const MALAYSIA = "try-out/malaysia";
const ATLANTIS = "try-out/atlantis";

const HUB = {
  countries: [
    {
      countryCode: "ID",
      countryKey: "indonesia",
      description: "Indonesian exams",
      examCount: 2,
      publicPath: INDONESIA,
      title: "Indonesia",
    },
    {
      countryCode: "DE",
      countryKey: "germany",
      examCount: 1,
      publicPath: GERMANY,
      title: "Germany",
    },
    {
      countryCode: "MY",
      countryKey: "malaysia",
      examCount: 1,
      publicPath: MALAYSIA,
      title: "Malaysia",
    },
  ],
  sourceRevision: "2026-10-01",
};

beforeEach(() => {
  vi.clearAllMocks();
  mocks.readTryoutRouteLabels.mockReturnValue(Effect.succeed({ home: "Home" }));
  mocks.readServerTranslator.mockImplementation(
    ({ namespace }: { readonly namespace: string }) =>
      Promise.resolve((key: string) =>
        namespace === "Common" ? "Try out" : `${namespace}.${key}`
      )
  );
  mocks.readTryoutHubPage.mockReturnValue(Effect.succeed(HUB));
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
    "lists each country alone, in catalog order, with its own design and its page",
    () =>
      Effect.gen(function* () {
        const route = yield* readTryoutHubRoute("en");

        expect(route.kind).toBe("found");
        expect(route.title).toBe("Try out");
        expect(
          Arr.map(route.countries, (country) => ({
            imageSrc: "imageSrc" in country ? country.imageSrc : undefined,
            publicPath: country.publicPath,
          }))
        ).toEqual([
          {
            imageSrc: "/open-graph/tryout/indonesia/en-index.png",
            publicPath: INDONESIA,
          },
          {
            imageSrc: "/open-graph/tryout/germany/en-index.png",
            publicPath: GERMANY,
          },
          {
            imageSrc: "/open-graph/tryout/malaysia/en-index.png",
            publicPath: MALAYSIA,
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
          image: "/open-graph/tryout/en-index.png",
          items: [
            {
              description: "Indonesian exams",
              name: "Indonesia",
              url: "https://nakafa.com/en/try-out/indonesia",
            },
            {
              name: "Germany",
              url: "https://nakafa.com/en/try-out/germany",
            },
            {
              name: "Malaysia",
              url: "https://nakafa.com/en/try-out/malaysia",
            },
          ],
          title: "Try out",
        });
      })
  );

  it.effect(
    "draws a tile for a country without a design, and shares the English hub design where the title differs",
    () =>
      Effect.gen(function* () {
        mocks.readTryoutHubPage.mockReturnValueOnce(
          Effect.succeed({
            countries: [
              {
                countryCode: "XA",
                countryKey: "atlantis",
                examCount: 0,
                publicPath: ATLANTIS,
                title: "Atlantis",
              },
            ],
            sourceRevision: "2026-10-01",
          })
        );

        const route = yield* readTryoutHubRoute("de");
        expect(route.countries).toEqual([
          {
            countryCode: "XA",
            countryKey: "atlantis",
            examCount: 0,
            publicPath: ATLANTIS,
            title: "Atlantis",
          },
        ]);
        expect(route.head.image).toBe("/open-graph/tryout/en-index.png");
      })
  );

  it("answers the hub route through its server handler", async () => {
    const result = await readTryoutHubHandler({ data: { locale: "en" } });
    expect(result.kind).toBe("found");
    expect(result.head.canonicalPath).toBe("/en/try-out");
  });
});
