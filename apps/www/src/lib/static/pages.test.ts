import { describe, expect, it } from "@effect/vitest";
import { Effect } from "effect";
import {
  isListedEntry,
  isUnlistedPath,
  readStaticPagePaths,
  selectStaticPagePaths,
} from "@/lib/static/pages";

const sitemap = vi.hoisted(() => ({
  descriptors: vi.fn(),
  entries: vi.fn(),
}));

vi.mock("@/lib/sitemap/catalog", () => ({
  /** Controls the sitemap pages that the active release lists. */
  readSitemapPageDescriptors: sitemap.descriptors,
}));

vi.mock("@/lib/sitemap/entries", () => ({
  /** Controls the canonical URLs of one sitemap page. */
  getSitemapEntries: sitemap.entries,
}));

describe("pages the sitemap leaves out", () => {
  it("leaves out try-out sets and sections, and keeps hub, country, group and track pages", () => {
    expect(isUnlistedPath("/en/try-out")).toBe(false);
    expect(isUnlistedPath("/en/try-out/indonesia")).toBe(false);
    expect(isUnlistedPath("/en/try-out/indonesia/tka/sma-ma-smk")).toBe(false);
    expect(isUnlistedPath("/en/try-out/indonesia/snbt/2027/utbk")).toBe(false);
    expect(isUnlistedPath("/en/try-out/indonesia/snbt/2027/utbk/set-1")).toBe(
      true
    );
    expect(
      isUnlistedPath(
        "/en/try-out/indonesia/snbt/2027/utbk/set-1/general-reasoning"
      )
    ).toBe(true);
    expect(isUnlistedPath("/en/subjects/a/b/c/d/e")).toBe(false);
  });

  it("leaves out the Quran index, every surah and the search page", () => {
    expect(isUnlistedPath("/id/quran")).toBe(true);
    expect(isUnlistedPath("/de/quran/2")).toBe(true);
    expect(isUnlistedPath("/ms/search")).toBe(true);
    expect(isUnlistedPath("/id/materi/matematika/lingkaran/busur")).toBe(false);
    expect(isUnlistedPath("/en/articles/politics/x")).toBe(false);
  });
});

describe("listed sitemap entries", () => {
  it("lists an entry unless its producer marks it unlisted or its address is unlisted", () => {
    expect(
      isListedEntry({ url: "https://nakafa.com/en/curriculum/kssm" })
    ).toBe(true);
    expect(
      isListedEntry({
        unlisted: true,
        url: "https://nakafa.com/en/curriculum/singapore-moe/secondary",
      })
    ).toBe(false);
    expect(isListedEntry({ url: "https://nakafa.com/en/quran/1" })).toBe(false);
  });
});

describe("static page paths", () => {
  it("keeps the sitemap's public URLs and adds the sign-in page of every locale", () => {
    const paths = selectStaticPagePaths({
      locales: ["en", "id"],
      sitemapPaths: [
        "/en/articles/politics/x",
        "/en/articles/politics",
        "/en/articles",
        "/en/contributor",
        "/en/curriculum/merdeka",
        "/en/pricing",
        "/en/privacy-policy",
        "/en/quran/1",
        "/en/subjects/mathematics/algebra/linear",
        "/en/try-out",
        "/en/try-out/indonesia",
        "/en/try-out/indonesia/snbt/2027",
        "/id/kurikulum/merdeka",
      ],
    });

    expect(paths).toEqual([
      "/en/articles",
      "/en/articles/politics",
      "/en/articles/politics/x",
      "/en/auth",
      "/en/contributor",
      "/en/curriculum/merdeka",
      "/en/pricing",
      "/en/privacy-policy",
      "/en/quran/1",
      "/en/subjects/mathematics/algebra/linear",
      "/en/try-out",
      "/en/try-out/indonesia",
      "/en/try-out/indonesia/snbt/2027",
      "/id/auth",
      "/id/kurikulum/merdeka",
    ]);
  });

  it("keeps the search screen and every try-out group, track, set and section", () => {
    const paths = selectStaticPagePaths({
      locales: ["en"],
      sitemapPaths: [
        "/en/search",
        "/en/try-out/indonesia/snbt/2027",
        "/en/try-out/indonesia/snbt/2027/utbk",
        "/en/try-out/indonesia/snbt/2027/utbk/set-1",
        "/en/try-out/indonesia/snbt/2027/utbk/set-1/general-reasoning",
      ],
    });

    expect(paths).toEqual([
      "/en/auth",
      "/en/search",
      "/en/try-out/indonesia/snbt/2027",
      "/en/try-out/indonesia/snbt/2027/utbk",
      "/en/try-out/indonesia/snbt/2027/utbk/set-1",
      "/en/try-out/indonesia/snbt/2027/utbk/set-1/general-reasoning",
    ]);
  });

  it("lists each path once, in a stable order", () => {
    const paths = selectStaticPagePaths({
      locales: ["en", "en"],
      sitemapPaths: ["/en/quran/2", "/en/quran/1", "/en/quran/1"],
    });

    expect(paths).toEqual(["/en/auth", "/en/quran/1", "/en/quran/2"]);
  });

  it.effect("reads the public paths of every sitemap page of the release", () =>
    Effect.gen(function* () {
      sitemap.descriptors.mockReturnValue(
        Effect.succeed([{ id: "base" }, { id: "quran_en" }])
      );
      sitemap.entries.mockImplementation(({ pageId }: { pageId: string }) =>
        Effect.succeed(
          pageId === "base"
            ? [{ url: "https://nakafa.com/en/pricing" }]
            : [{ url: "https://nakafa.com/en/quran/1" }]
        )
      );

      const paths = yield* readStaticPagePaths();

      expect(paths).toContain("/en/pricing");
      expect(paths).toContain("/en/quran/1");
      expect(paths).toContain("/de/auth");
      expect(paths).toContain("/id/auth");
    })
  );
});
