// @vitest-environment node

import { beforeEach, describe, expect, it } from "@effect/vitest";
import { makeQuranSurah } from "@repo/backend/test/quran/rows";
import { Effect } from "effect";
import { readQuranIndexPage } from "@/lib/content/quran/catalog.server";

const quran = vi.hoisted(() => ({ catalog: vi.fn() }));

vi.mock("@/lib/content/quran/publication", () => ({
  readPublishedQuranCatalog: quran.catalog,
}));

beforeEach(() => {
  quran.catalog.mockReset().mockReturnValue(
    Effect.succeed({
      surahs: [makeQuranSurah(1), makeQuranSurah(2)],
    })
  );
});

describe("readQuranIndexPage", () => {
  it.effect(
    "reads the localized Quran surah catalog, breadcrumbs, and social artwork",
    () =>
      Effect.gen(function* () {
        const page = yield* readQuranIndexPage({ locale: "en" });

        expect(page.locale).toBe("en");
        expect(page.surahs).toHaveLength(2);
        expect(page.breadcrumbs).toHaveLength(2);
        expect(page.title).toBeTruthy();
        expect(page.description).toBeTruthy();
      })
  );
});
