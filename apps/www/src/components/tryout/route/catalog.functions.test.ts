// @vitest-environment node

import { beforeEach, describe, expect, it } from "@effect/vitest";
import { Effect } from "effect";
import type { CatalogQuery } from "@/components/tryout/catalog/table/query";
import {
  readTryoutCountryHandler,
  readTryoutGroupHandler,
  readTryoutTrackHandler,
  readTryoutTrackListHandler,
} from "@/components/tryout/route/catalog.server";

const catalog = vi.hoisted(() => ({
  getAksaraTreeUrl: vi.fn(),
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
vi.mock("@/lib/content/repository", () => ({
  getAksaraTreeUrl: catalog.getAksaraTreeUrl,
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
vi.mock("@repo/internationalization/src/translator", () => ({
  readServerTranslator: catalog.readServerTranslator,
}));

const COUNTRY = "try-out/id";
const GROUP = "try-out/id/snbt/2027";
const TRACK = "try-out/id/snbt/2027/utbk";

const countryPage = { country: { countryKey: "id" }, exams: [] };
const hub = { countries: [], sourceRevision: undefined };
const search = {
  direction: "asc",
  level: "all",
  sort: "title",
  status: "all",
} satisfies CatalogQuery;
const track = { countryKey: "id", examKey: "snbt", trackKey: "2027" };

beforeEach(() => {
  vi.clearAllMocks();
  catalog.readServerTranslator.mockImplementation(() =>
    Promise.resolve((key: string) => key)
  );
  catalog.readTryoutMetadata.mockReturnValue(
    Effect.succeed({ route: undefined })
  );
  catalog.readTryoutHubPage.mockReturnValue(Effect.succeed(hub));
  catalog.readTryoutCountryPage.mockReturnValue(
    Effect.succeedSome(countryPage)
  );
  catalog.readTryoutGroupPage.mockReturnValue(Effect.void);
  catalog.readTryoutTrackPage.mockReturnValue(Effect.void);
  catalog.readRuntimeCurriculumCatalog.mockReturnValue(
    Effect.succeed({ entries: [], sourceRevision: null })
  );
});

describe("try-out catalog server functions", () => {
  it("answers one country through its server handler", async () => {
    catalog.readTryoutCountryPage.mockReturnValueOnce(Effect.succeedNone);

    await expect(
      readTryoutCountryHandler({ data: { country: "id", locale: "en" } })
    ).resolves.toEqual({ kind: "notFound" });
    expect(catalog.readTryoutCountryPage).toHaveBeenCalledExactlyOnceWith(
      "en",
      COUNTRY
    );
  });

  it("answers one group through its server handler", async () => {
    await expect(
      readTryoutGroupHandler({
        data: { country: "id", exam: "snbt", group: "2027", locale: "en" },
      })
    ).resolves.toEqual({ kind: "notFound" });
    expect(catalog.readTryoutGroupPage).toHaveBeenCalledExactlyOnceWith(
      "en",
      GROUP
    );
  });

  it("answers one track through its server handler", async () => {
    await expect(
      readTryoutTrackHandler({
        data: {
          country: "id",
          exam: "snbt",
          group: "2027",
          locale: "en",
          search: {
            direction: "asc",
            level: "all",
            sort: "order",
            status: "all",
          },
          track: "utbk",
        },
      })
    ).resolves.toEqual({ kind: "notFound" });
    expect(catalog.readTryoutTrackPage).toHaveBeenCalledExactlyOnceWith(
      "en",
      TRACK
    );
  });

  it("answers the set list of one track with its query", async () => {
    catalog.readTryoutSetList.mockReturnValue(
      Effect.succeed({ page: [], isDone: true })
    );

    const answer = await readTryoutTrackListHandler({
      data: { locale: "en", search, track },
    });

    expect(answer.result).toEqual({ page: [], isDone: true });
    expect(answer.args).toMatchObject({
      countryKey: "id",
      examKey: "snbt",
      filter: "all",
      level: "all",
      locale: "en",
      sort: { direction: "asc", field: "title" },
      trackKey: "2027",
    });
    expect(catalog.readTryoutSetList).toHaveBeenCalledExactlyOnceWith(
      answer.args
    );
  });
});
