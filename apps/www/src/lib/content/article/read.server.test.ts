// @vitest-environment node

import { beforeEach, describe, expect, it } from "@effect/vitest";
import { GitCommitShaSchema } from "@nakafa/aksara-contracts/ids";
import { Effect } from "effect";
import { readArticlePage } from "@/lib/content/article/read.server";

const mocks = vi.hoisted(() => ({
  publication: vi.fn(),
}));

const revision = GitCommitShaSchema.make("a".repeat(40));

vi.mock("@/lib/content/article/publication", () => ({
  getArticlePublication: mocks.publication,
}));

const PROJECTION = {
  appLocale: "en",
  categoryTitle: "Politics",
  metadata: {
    authors: [{ name: "Nakafa" }],
    datePublished: "2026-01-01",
    description: "Article summary",
    title: "First article",
  },
  publicPath: "articles/politics/first",
};

function publishedArticle(sourceRevision: typeof revision | null) {
  return {
    model: {
      alternates: [PROJECTION],
      projection: PROJECTION,
    },
    published: {
      body: { children: [], kind: "fragment" },
      categoryTitle: "Politics",
      contentId: "article:politics/first",
      headings: [],
      metadata: PROJECTION.metadata,
      rawMdx: "# Article",
      references: [],
      sourcePath: "packages/corpus/articles/politics/first/en.mdx",
      sourceRevision,
    },
  };
}

const INPUT = {
  category: "politics",
  locale: "en",
  slug: "first",
};

beforeEach(() => {
  vi.clearAllMocks();
  mocks.publication.mockReturnValue(
    Effect.succeedSome(publishedArticle(revision))
  );
});

describe("readArticlePage", () => {
  it.effect("returns NotFound for an invalid category or article slug", () =>
    Effect.gen(function* () {
      expect(
        yield* readArticlePage({ ...INPUT, category: "INVALID CATEGORY!" })
      ).toEqual({ _tag: "NotFound" });
      expect(
        yield* readArticlePage({ ...INPUT, slug: "INVALID SLUG!" })
      ).toEqual({ _tag: "NotFound" });
    })
  );

  it.effect(
    "returns NotFound when the article is missing from the release",
    () =>
      Effect.gen(function* () {
        mocks.publication.mockReturnValueOnce(Effect.succeedNone);
        expect(yield* readArticlePage(INPUT)).toEqual({ _tag: "NotFound" });
      })
  );

  it.effect(
    "returns Found with source links when the release has a Git revision",
    () =>
      Effect.gen(function* () {
        const result = yield* readArticlePage(INPUT);
        expect(result._tag).toBe("Found");
        if (result._tag === "Found") {
          expect(result.page.content).toBeUndefined();
          expect(result.page.copySourceUrl).toBeTruthy();
          expect(result.page.sourceUrl).toContain(revision);
          expect(result.page.categoryLabel).toBe("Politics");
          expect(result.page.locale).toBe("en");
        }
      })
  );

  it.effect(
    "returns Found with raw MDX and null source links without a Git revision",
    () =>
      Effect.gen(function* () {
        mocks.publication.mockReturnValueOnce(
          Effect.succeedSome(publishedArticle(null))
        );
        const result = yield* readArticlePage(INPUT);
        expect(result._tag).toBe("Found");
        if (result._tag === "Found") {
          expect(result.page.content).toBe("# Article");
          expect(result.page.copySourceUrl).toBeNull();
          expect(result.page.sourceUrl).toBeNull();
        }
      })
  );
});
