// @vitest-environment node

import { beforeEach, describe, expect, it } from "@effect/vitest";
import { encodeArticlePublicationCursor } from "@repo/contents/publication";
import { Effect } from "effect";
import {
  readArticleCategoryPage,
  readArticleIndexPage,
} from "@/lib/content/article/listing.server";

const MANIFEST = `sha256:${"a".repeat(64)}`;
const PAGED_CURSOR = encodeArticlePublicationCursor("c2");

const articleMocks = vi.hoisted(() => ({
  readPublishedArticleCategories: vi.fn(),
  readPublishedArticleCategory: vi.fn(),
  readPublishedCategories: vi.fn(),
  readPublishedCategoryAlternates: vi.fn(),
  readPublishedCategoryPage: vi.fn(),
}));

vi.mock("@/lib/content/article/catalog", () => ({
  readPublishedCategories: articleMocks.readPublishedCategories,
}));

vi.mock("@/lib/content/article/category", () => ({
  readPublishedArticleCategories: articleMocks.readPublishedArticleCategories,
  readPublishedArticleCategory: articleMocks.readPublishedArticleCategory,
  readPublishedCategoryAlternates: articleMocks.readPublishedCategoryAlternates,
  readPublishedCategoryPage: articleMocks.readPublishedCategoryPage,
}));

const MODEL = {
  category: "politics",
  locale: "en",
  route: "politics",
  title: "Politics",
};

const ARTICLE_ITEM = {
  authors: [{ name: "Nakafa" }],
  category: "politics",
  date: "2026-01-01",
  description: "Article summary",
  locale: "en",
  publicPath: "articles/politics/first",
  slug: "first",
  title: "First article",
};

beforeEach(() => {
  vi.clearAllMocks();
  articleMocks.readPublishedCategories.mockReturnValue(
    Effect.succeed({
      categories: [
        { category: "politics", route: "politics", title: "Politics" },
      ],
      nextCursor: null,
      stale: false,
    })
  );
  articleMocks.readPublishedArticleCategory.mockReturnValue(
    Effect.succeedSome(MODEL)
  );
  articleMocks.readPublishedCategoryPage.mockReturnValue(
    Effect.succeed({
      articles: [ARTICLE_ITEM],
      nextCursor: null,
      stale: false,
    })
  );
  articleMocks.readPublishedArticleCategories.mockReturnValue(
    Effect.succeed({
      categories: [
        { category: "politics", route: "politics", title: "Politics" },
      ],
    })
  );
  articleMocks.readPublishedCategoryAlternates.mockReturnValue(
    Effect.succeed([
      { appLocale: "en", publicPath: "articles/politics" },
      { appLocale: "id", publicPath: "articles/politik" },
    ])
  );
});

describe("readArticleIndexPage", () => {
  it.effect("returns NotFound for a malformed cursor search", () =>
    Effect.gen(function* () {
      const result = yield* readArticleIndexPage({
        cursor: "c1",
        locale: "en",
      });
      expect(result).toEqual({ _tag: "NotFound" });
    })
  );

  it.effect("returns Redirect when the catalog reports a stale cursor", () =>
    Effect.gen(function* () {
      articleMocks.readPublishedCategories.mockReturnValueOnce(
        Effect.succeed({ categories: [], nextCursor: null, stale: true })
      );
      const result = yield* readArticleIndexPage({ locale: "en" });
      expect(result).toEqual({ _tag: "Redirect" });
    })
  );

  it.effect(
    "returns Found with breadcrumbs and categories for a valid page",
    () =>
      Effect.gen(function* () {
        const result = yield* readArticleIndexPage({ locale: "en" });
        expect(result._tag).toBe("Found");
        if (result._tag === "Found") {
          expect(result.page.categories).toHaveLength(1);
          expect(result.page.breadcrumbs).toHaveLength(2);
          expect(result.page.locale).toBe("en");
        }
      })
  );
});

describe("readArticleCategoryPage", () => {
  it.effect("returns NotFound for an invalid category slug", () =>
    Effect.gen(function* () {
      const result = yield* readArticleCategoryPage({
        category: "INVALID SLUG!",
        locale: "en",
      });
      expect(result).toEqual({ _tag: "NotFound" });
    })
  );

  it.effect(
    "returns NotFound when the category is missing from the release",
    () =>
      Effect.gen(function* () {
        articleMocks.readPublishedArticleCategory.mockReturnValueOnce(
          Effect.succeedNone
        );
        const result = yield* readArticleCategoryPage({
          category: "politics",
          locale: "en",
        });
        expect(result).toEqual({ _tag: "NotFound" });
      })
  );

  it.effect(
    "returns NotFound when the category first page has no articles",
    () =>
      Effect.gen(function* () {
        articleMocks.readPublishedCategoryPage.mockReturnValueOnce(
          Effect.succeed({ articles: [], nextCursor: null, stale: false })
        );
        const result = yield* readArticleCategoryPage({
          category: "politics",
          locale: "en",
        });
        expect(result).toEqual({ _tag: "NotFound" });
      })
  );

  it.effect("returns NotFound for a malformed category cursor", () =>
    Effect.gen(function* () {
      const result = yield* readArticleCategoryPage({
        category: "politics",
        cursor: "c1",
        locale: "en",
      });
      expect(result).toEqual({ _tag: "NotFound" });
    })
  );

  it.effect(
    "returns Redirect when the cursor asks for a publication reset",
    () =>
      Effect.gen(function* () {
        const result = yield* readArticleCategoryPage({
          category: "politics",
          cursor: "legacy-cursor",
          locale: "en",
          manifest: MANIFEST,
          release: "rel-1",
        });
        expect(result).toEqual({ _tag: "Redirect" });
      })
  );

  it.effect("returns Redirect when a paged cursor turns stale", () =>
    Effect.gen(function* () {
      articleMocks.readPublishedCategoryPage
        .mockReturnValueOnce(
          Effect.succeed({
            articles: [ARTICLE_ITEM],
            nextCursor: PAGED_CURSOR,
            stale: false,
          })
        )
        .mockReturnValueOnce(
          Effect.succeed({ articles: [], nextCursor: null, stale: true })
        );
      const result = yield* readArticleCategoryPage({
        category: "politics",
        cursor: PAGED_CURSOR,
        locale: "en",
        manifest: MANIFEST,
        release: "rel-1",
      });
      expect(result).toEqual({ _tag: "Redirect" });
    })
  );

  it.effect("returns NotFound when a paged cursor returns an empty list", () =>
    Effect.gen(function* () {
      articleMocks.readPublishedCategoryPage
        .mockReturnValueOnce(
          Effect.succeed({
            articles: [ARTICLE_ITEM],
            nextCursor: PAGED_CURSOR,
            stale: false,
          })
        )
        .mockReturnValueOnce(
          Effect.succeed({ articles: [], nextCursor: null, stale: false })
        );
      const result = yield* readArticleCategoryPage({
        category: "politics",
        cursor: PAGED_CURSOR,
        locale: "en",
        manifest: MANIFEST,
        release: "rel-1",
      });
      expect(result).toEqual({ _tag: "NotFound" });
    })
  );

  it.effect("returns Found with alternates, categories, and breadcrumbs", () =>
    Effect.gen(function* () {
      const result = yield* readArticleCategoryPage({
        category: "politics",
        locale: "en",
      });
      expect(result._tag).toBe("Found");
      if (result._tag === "Found") {
        expect(result.page.articles).toHaveLength(1);
        expect(result.page.categories).toHaveLength(1);
        expect(result.page.breadcrumbs).toHaveLength(3);
        expect(result.page.categoryPath).toBe("/articles/politics");
      }
    })
  );
});
