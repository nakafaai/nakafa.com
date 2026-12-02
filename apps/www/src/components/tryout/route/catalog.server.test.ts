// @vitest-environment node

import { beforeEach, describe, expect, it } from "@effect/vitest";
import { Effect } from "effect";
import type { CatalogQuery } from "@/components/tryout/catalog/table/query";
import {
  readTryoutCountryRoute,
  readTryoutGroupRoute,
  readTryoutTrackRoute,
  readTryoutTrackSetList,
} from "@/components/tryout/route/catalog.server";

const catalog = vi.hoisted(() => ({
  getAppSocialArtwork: vi.fn(),
  getOgUrl: vi.fn(),
  readRuntimeCurriculumCatalog: vi.fn(),
  readServerTranslator: vi.fn(),
  readTryoutCountryPage: vi.fn(),
  readTryoutGroupPage: vi.fn(),
  readTryoutHubPage: vi.fn(),
  readTryoutMetadata: vi.fn(),
  readTryoutSetList: vi.fn(),
  readTryoutTrackPage: vi.fn(),
  resolveTryoutExamArtwork: vi.fn(),
}));

vi.mock("@tanstack/react-start/server", () => ({
  getRequest: () => new Request("https://nakafa.com/en/try-out"),
}));
vi.mock("@/components/tryout/catalog/source.server", () => ({
  readTryoutCountryPage: catalog.readTryoutCountryPage,
  readTryoutGroupPage: catalog.readTryoutGroupPage,
  readTryoutHubPage: catalog.readTryoutHubPage,
  readTryoutMetadata: catalog.readTryoutMetadata,
  readTryoutSetList: catalog.readTryoutSetList,
  readTryoutTrackPage: catalog.readTryoutTrackPage,
}));
vi.mock("@/lib/curriculum/model", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@/lib/curriculum/model")>()),
  readRuntimeCurriculumCatalog: catalog.readRuntimeCurriculumCatalog,
}));
vi.mock("@/lib/og/app", () => ({
  getAppSocialArtwork: catalog.getAppSocialArtwork,
}));
vi.mock("@/lib/seo/social", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@/lib/seo/social")>()),
  getOgUrl: catalog.getOgUrl,
}));
vi.mock("@/lib/tryout/artwork", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@/lib/tryout/artwork")>()),
  resolveTryoutExamArtwork: catalog.resolveTryoutExamArtwork,
}));
vi.mock("@repo/internationalization/src/translator", () => ({
  readServerTranslator: catalog.readServerTranslator,
}));

const COUNTRY = "try-out/id";
const EXAM = "try-out/id/snbt";
const GROUP = "try-out/id/snbt/2027";
const TRACK = "try-out/id/snbt/2027/utbk";

const countryPage = {
  country: { countryKey: "id", title: "Indonesia" },
  exams: [
    { examKey: "snbt", imageKey: "exam-a", publicPath: EXAM, title: "SNBT" },
    {
      examKey: "utbk",
      imageKey: "exam-b",
      publicPath: "try-out/id/utbk",
      title: "UTBK",
    },
  ],
  sourceRevision: "2026-10-02",
};
const groups = [
  { entryPath: TRACK, groupKey: "2027", publicPath: GROUP, title: "2027" },
];
/** A group that holds its track cards, so it is its own entry. */
const groupPage = {
  exam: { examKey: "snbt", groupAxis: "year", title: "SNBT" },
  group: { groupKey: "2027", publicPath: GROUP, title: "2027" },
  groups: [{ ...groups[0], entryPath: GROUP }],
  tracks: [],
};
const trackPage = {
  country: {
    countryCode: "ID",
    countryKey: "id",
    publicPath: COUNTRY,
    title: "Indonesia",
  },
  exam: { examKey: "snbt", groupAxis: "year", title: "SNBT" },
  group: { groupKey: "2027", publicPath: GROUP, title: "2027" },
  groups,
  publicPath: TRACK,
  track: { publicPath: TRACK, title: "UTBK", trackKey: "2027" },
};
const hub = {
  countries: [
    { countryCode: "ID", publicPath: COUNTRY, title: "Indonesia" },
    { countryCode: "DE", publicPath: "try-out/de", title: "Germany" },
  ],
  sourceRevision: undefined,
};
/** The country's address in each locale, as the catalog resolves its node: its slug differs in German. */
const ALTERNATES = [
  { appLocale: "en", publicPath: COUNTRY },
  { appLocale: "id", publicPath: COUNTRY },
  { appLocale: "de", publicPath: "try-out/indonesien" },
];
const publishedRoute = {
  alternates: ALTERNATES,
  canonicalPath: COUNTRY,
  description: "Country",
  publicPath: COUNTRY,
  socialImageIdentity: null,
  title: "Indonesia",
};

function publishRoute(route: object | undefined) {
  catalog.readTryoutMetadata.mockReturnValue(Effect.succeed({ route }));
}

beforeEach(() => {
  vi.clearAllMocks();
  catalog.readServerTranslator.mockImplementation(() =>
    Promise.resolve((key: string, values?: { readonly name?: string }) =>
      values?.name === undefined ? key : `${key} ${values.name}`
    )
  );
  catalog.readTryoutSetList.mockReturnValue(
    Effect.succeed({ isDone: true, page: [] })
  );
  catalog.readRuntimeCurriculumCatalog.mockReturnValue(
    Effect.succeed({ entries: [], sourceRevision: null })
  );
  catalog.getOgUrl.mockReturnValue("og-url");
  catalog.getAppSocialArtwork.mockReturnValue("og-app");
  catalog.readTryoutHubPage.mockReturnValue(Effect.succeed(hub));
  catalog.readTryoutCountryPage.mockReturnValue(
    Effect.succeedSome(countryPage)
  );
  catalog.readTryoutGroupPage.mockReturnValue(Effect.succeed(groupPage));
  catalog.readTryoutTrackPage.mockReturnValue(Effect.succeed(trackPage));
  catalog.resolveTryoutExamArtwork.mockImplementation(({ examKey }) =>
    Effect.succeed({
      cardImageSrc: examKey === "snbt" ? "card-snbt.png" : undefined,
      socialImageSrc: "social-snbt.png",
    })
  );
  publishRoute(publishedRoute);
});

/** Reads the country route of the fixture address. */
const readCountry = () =>
  readTryoutCountryRoute({ country: "id", locale: "en" });

describe("readTryoutCountryRoute", () => {
  it.effect(
    "answers not found when the country page or its head is missing",
    () =>
      Effect.gen(function* () {
        catalog.readTryoutCountryPage.mockReturnValueOnce(Effect.succeedNone);
        expect(yield* readCountry()).toEqual({ kind: "notFound" });

        publishRoute(undefined);
        expect(yield* readCountry()).toEqual({ kind: "notFound" });
      })
  );

  it.effect(
    "gives a country page its own design as its social image, and the generated image otherwise",
    () =>
      Effect.gen(function* () {
        expect(yield* readCountry()).toMatchObject({
          head: { image: "og-url" },
        });
        catalog.readTryoutCountryPage.mockReturnValueOnce(
          Effect.succeedSome({
            ...countryPage,
            country: { countryKey: "indonesia" },
          })
        );
        expect(yield* readCountry()).toMatchObject({
          head: { image: "/open-graph/tryout/indonesia/en-index.png" },
        });
      })
  );

  it.effect(
    "shows each exam with its card artwork where the catalog names one",
    () =>
      Effect.gen(function* () {
        const route = yield* readCountry();

        expect(route).toMatchObject({
          kind: "found",
          exams: [
            { examKey: "snbt", imageSrc: "card-snbt.png" },
            { examKey: "utbk" },
          ],
          title: "Indonesia",
          trail: {
            country: {
              current: COUNTRY,
              options: [{ value: COUNTRY }, { value: "try-out/de" }],
            },
          },
        });
      })
  );
});

/** Reads the group route of the fixture address. */
const readGroup = () =>
  readTryoutGroupRoute({
    country: "id",
    exam: "snbt",
    group: "2027",
    locale: "en",
  });

describe("readTryoutGroupRoute", () => {
  it.effect(
    "answers not found when the group, its country or its head is missing",
    () =>
      Effect.gen(function* () {
        catalog.readTryoutGroupPage.mockReturnValueOnce(Effect.void);
        expect(yield* readGroup()).toEqual({ kind: "notFound" });

        catalog.readTryoutCountryPage.mockReturnValueOnce(Effect.succeedNone);
        expect(yield* readGroup()).toEqual({ kind: "notFound" });

        publishRoute(undefined);
        expect(yield* readGroup()).toEqual({ kind: "notFound" });
      })
  );

  it.effect("sends a group with one track to that track's set table", () =>
    Effect.gen(function* () {
      catalog.readTryoutGroupPage.mockReturnValueOnce(
        Effect.succeed({ ...groupPage, groups })
      );

      expect(yield* readGroup()).toEqual({ entryPath: TRACK, kind: "entry" });
    })
  );

  it.effect(
    "names a single year in its exam's crumb, and keeps a grade as a crumb of its own",
    () =>
      Effect.gen(function* () {
        const year = yield* readGroup();
        expect(year).toMatchObject({
          head: { title: "search-title SNBT 2027" },
          kind: "found",
          page: groupPage,
          title: "SNBT 2027",
          trail: {
            country: { current: COUNTRY },
            exam: {
              label: "SNBT 2027",
              options: [
                { examKey: "snbt", title: "SNBT", value: EXAM },
                { examKey: "utbk", title: "UTBK", value: "try-out/id/utbk" },
              ],
            },
          },
        });
        expect(year).not.toHaveProperty("trail.group");
        expect(year).not.toHaveProperty("trail.track");

        catalog.readTryoutGroupPage.mockReturnValueOnce(
          Effect.succeed({
            ...groupPage,
            exam: { examKey: "tka", groupAxis: "grade", title: "TKA" },
          })
        );
        expect(yield* readGroup()).toMatchObject({
          trail: {
            exam: { label: "TKA" },
            group: {
              axis: "grade",
              current: GROUP,
              options: [
                {
                  entryPath: GROUP,
                  groupKey: "2027",
                  title: "2027",
                  value: GROUP,
                },
              ],
            },
          },
        });
      })
  );
});

/** The default catalog query of a track page. */
const TRACK_SEARCH = {
  direction: "asc",
  level: "all",
  sort: "order",
  status: "all",
} satisfies CatalogQuery;

/** Reads the track route of the fixture address with the default query. */
const readTrack = () =>
  readTryoutTrackRoute({
    country: "id",
    exam: "snbt",
    group: "2027",
    locale: "en",
    search: TRACK_SEARCH,
    track: "utbk",
  });

describe("readTryoutTrackRoute", () => {
  it.effect("keeps the description a track was published with", () =>
    Effect.gen(function* () {
      const track = { ...trackPage.track, description: "Written for it." };
      catalog.readTryoutTrackPage.mockReturnValueOnce(
        Effect.succeed({ ...trackPage, track })
      );

      expect(yield* readTrack()).toMatchObject({
        head: { description: "Written for it." },
      });
    })
  );

  it.effect(
    "shares a track's reviewed artwork as its social image, and the generated image otherwise",
    () =>
      Effect.gen(function* () {
        expect(yield* readTrack()).toMatchObject({
          head: { image: "og-url" },
        });

        catalog.readTryoutTrackPage.mockReturnValueOnce(
          Effect.succeed({
            ...trackPage,
            country: { ...trackPage.country, countryKey: "indonesia" },
            exam: { examKey: "tka", groupAxis: "grade", title: "TKA" },
            track: {
              publicPath: TRACK,
              title: "Compulsory Mathematics",
              trackKey: "compulsory-mathematics",
            },
          })
        );
        expect(yield* readTrack()).toMatchObject({
          head: {
            image:
              "/open-graph/tryout/indonesia/tka/en-compulsory-mathematics.png",
          },
        });
      })
  );

  it.effect(
    "answers not found when the track, its group, its country or its head is missing",
    () =>
      Effect.gen(function* () {
        catalog.readTryoutTrackPage.mockReturnValueOnce(Effect.void);
        expect(yield* readTrack()).toEqual({ kind: "notFound" });

        catalog.readTryoutGroupPage.mockReturnValueOnce(Effect.void);
        expect(yield* readTrack()).toEqual({ kind: "notFound" });

        catalog.readTryoutCountryPage.mockReturnValueOnce(Effect.succeedNone);
        expect(yield* readTrack()).toEqual({ kind: "notFound" });

        publishRoute(undefined);
        expect(yield* readTrack()).toEqual({ kind: "notFound" });
      })
  );

  it.effect(
    "builds the track page with its trail, its group's tracks among it, and its set list",
    () =>
      Effect.gen(function* () {
        const tracks = [
          { publicPath: TRACK, title: "UTBK", trackKey: "utbk" },
          { publicPath: `${GROUP}/tps`, title: "TPS", trackKey: "tps" },
        ];
        catalog.readTryoutGroupPage.mockReturnValueOnce(
          Effect.succeed({ ...groupPage, tracks })
        );
        const route = yield* readTrack();

        expect(route).toMatchObject({
          trail: {
            country: { current: COUNTRY },
            exam: { label: "SNBT 2027" },
            track: {
              current: TRACK,
              options: [
                { title: "UTBK", trackKey: "utbk", value: TRACK },
                { title: "TPS", trackKey: "tps", value: `${GROUP}/tps` },
              ],
            },
          },
          head: {
            description: "track-metadata-description",
            title: "search-title SNBT 2027 UTBK",
          },
          kind: "found",
          list: { result: { isDone: true, page: [] } },
          page: trackPage,
        });
        expect(route).not.toHaveProperty("trail.group");
        expect(catalog.readTryoutSetList).toHaveBeenCalledExactlyOnceWith(
          expect.objectContaining({
            countryKey: "id",
            examKey: "snbt",
            trackKey: "2027",
          })
        );
      })
  );

  it.effect(
    "reads the unfiltered default window for the track guide when a filter is active",
    () =>
      Effect.gen(function* () {
        const setRow = {
          durationSeconds: 3600,
          entrySection: {
            questionCount: 30,
            sectionKey: "math",
            timeLimitSeconds: 3600,
            title: "Mathematics",
            visibility: "internal-entry",
          },
          questionCount: 30,
          sections: [],
        };
        catalog.readTryoutSetList
          .mockReturnValueOnce(Effect.succeed({ isDone: true, page: [] }))
          .mockReturnValueOnce(
            Effect.succeed({ isDone: true, page: [setRow] })
          );

        const route = yield* readTryoutTrackRoute({
          country: "id",
          exam: "snbt",
          group: "2027",
          locale: "en",
          search: { ...TRACK_SEARCH, level: "hard" },
          track: "utbk",
        });

        expect(catalog.readTryoutSetList).toHaveBeenCalledTimes(2);
        expect(route).toMatchObject({
          guide: {
            examName: "SNBT 2027 UTBK",
            setCount: 1,
            subtests: [
              { minutes: 60, questionCount: 30, title: "Mathematics" },
            ],
          },
          kind: "found",
        });
      })
  );
});

describe("readTryoutTrackSetList", () => {
  const track = { countryKey: "id", examKey: "snbt", trackKey: "2027" };

  it.effect("reads one window of the list with the query of the address", () =>
    Effect.gen(function* () {
      const list = yield* readTryoutTrackSetList({
        locale: "en",
        search: { ...TRACK_SEARCH, sort: "title" },
        track,
      });

      expect(catalog.readTryoutSetList).toHaveBeenCalledExactlyOnceWith(
        expect.objectContaining({
          countryKey: "id",
          examKey: "snbt",
          locale: "en",
          paginationOpts: { cursor: null, numItems: 25 },
          trackKey: "2027",
        })
      );
      expect(list.result).toEqual({ page: [], isDone: true });
    })
  );
});
