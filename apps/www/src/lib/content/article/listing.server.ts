import { ArticleRouteSlugSchema } from "@nakafa/aksara-contracts/projection/article";
import { loadLocaleMessages } from "@repo/internationalization/src/messages";
import { Array as Arr, Effect, Option, Schema } from "effect";
import { createTranslator } from "use-intl/core";
import type { ArticlePageCursor } from "@/lib/content/article/catalog";
import { readPublishedCategories } from "@/lib/content/article/catalog";
import {
  readPublishedArticleCategories,
  readPublishedArticleCategory,
  readPublishedCategoryAlternates,
  readPublishedCategoryPage,
} from "@/lib/content/article/category";
import type {
  ArticleCategoryInput,
  ArticleIndexInput,
} from "@/lib/content/article/listing.functions";
import {
  getArticleNextSearch,
  readArticlePageCursor,
  shouldResetArticlePublicationCursor,
} from "@/lib/content/article/query";
import { outcome } from "@/lib/content/outcome";
import { getLocaleOrThrow } from "@/lib/routing/locale/address";
import { createResolvedRouteAlternates } from "@/lib/seo/alternates";
import { createBreadcrumbItems } from "@/lib/seo/breadcrumbs";
import { toHeadAlternates } from "@/lib/seo/head";
import { serverHandler } from "@/lib/server/fn";

/** The first page of a category, which the reader needs before it can answer. */
const FIRST_PAGE: ArticlePageCursor = {
  cursor: null,
  expectedManifestHash: null,
  expectedReleaseId: null,
};

/**
 * Reads the article categories of one locale from the active release. The
 * decision to answer 404 or redirect is returned so the route loader sets the
 * status before streaming.
 */
export const readArticleIndexPage = Effect.fn("www.articles.index.read")(
  function* (data: typeof ArticleIndexInput.Type) {
    const locale = getLocaleOrThrow(data.locale);
    const cursor = readArticlePageCursor(data);
    if (Option.isNone(cursor)) {
      return outcome("NotFound", {});
    }
    const [catalog, messages] = yield* Effect.all(
      [
        readPublishedCategories({
          ...cursor.value,
          locale,
        }),
        Effect.promise(() => loadLocaleMessages(locale)),
      ],
      { concurrency: "unbounded" }
    );
    if (catalog.stale) {
      return outcome("Redirect", {});
    }
    const tCommon = createTranslator({
      locale,
      messages,
      namespace: "Common",
    });
    const tArticles = createTranslator({
      locale,
      messages,
      namespace: "Articles",
    });
    const breadcrumbs = createBreadcrumbItems(locale, [
      { name: tCommon("home"), path: "" },
      { name: tCommon("articles"), path: "/articles" },
    ]);

    return outcome("Found", {
      page: {
        breadcrumbs,
        categories: catalog.categories,
        description: tArticles("description"),
        locale,
        nextSearch: Option.getOrNull(getArticleNextSearch(catalog)),
        title: tCommon("articles"),
      },
    });
  }
);

/**
 * Reads one article category and its requested page from the active release.
 * A missing category, an empty one, or a malformed cursor is a 404; a stale
 * or reset cursor redirects to the category's first page.
 */
export const readArticleCategoryPage = Effect.fn("www.articles.category.read")(
  function* (data: typeof ArticleCategoryInput.Type) {
    const locale = getLocaleOrThrow(data.locale);
    if (!Schema.is(ArticleRouteSlugSchema)(data.category)) {
      return outcome("NotFound", {});
    }
    const selected = yield* readPublishedArticleCategory(data.category, locale);
    if (Option.isNone(selected)) {
      return outcome("NotFound", {});
    }
    const model = selected.value;
    const first = yield* readPublishedCategoryPage(model, FIRST_PAGE);
    if (first.articles.length === 0) {
      return outcome("NotFound", {});
    }
    const cursor = readArticlePageCursor(data);
    if (Option.isNone(cursor)) {
      return outcome("NotFound", {});
    }
    if (shouldResetArticlePublicationCursor(cursor.value)) {
      return outcome("Redirect", {});
    }
    // The default URL asks for the first page, which the first read holds.
    const catalog =
      cursor.value.cursor === null
        ? first
        : yield* readPublishedCategoryPage(model, cursor.value);
    if (catalog.stale) {
      return outcome("Redirect", {});
    }
    if (catalog.articles.length === 0) {
      return outcome("NotFound", {});
    }
    const [messages, { categories }, alternates] = yield* Effect.all(
      [
        Effect.promise(() => loadLocaleMessages(locale)),
        readPublishedArticleCategories(locale),
        readPublishedCategoryAlternates(model),
      ],
      { concurrency: "unbounded" }
    );
    const tCommon = createTranslator({
      locale,
      messages,
      namespace: "Common",
    });
    const tArticles = createTranslator({
      locale,
      messages,
      namespace: "Articles",
    });
    const categoryPath = `/articles/${model.route}`;
    const breadcrumbs = createBreadcrumbItems(locale, [
      { name: tCommon("home"), path: "" },
      { name: tCommon("articles"), path: "/articles" },
      { name: model.title, path: categoryPath },
    ]);

    return outcome("Found", {
      page: {
        // A category's slug differs by locale, so its language links come from the catalog.
        alternates: toHeadAlternates(
          createResolvedRouteAlternates(
            { appLocale: locale, publicPath: `articles/${model.route}` },
            alternates
          )
        ),
        articles: catalog.articles,
        breadcrumbs,
        categories: Arr.map(categories, ({ category, route, title }) => ({
          category,
          route,
          title,
        })),
        category: model.category,
        categoryPath,
        description: tArticles("category-description", {
          category: model.title,
        }),
        label: model.title,
        locale,
        // A reader searches for the articles of a subject ("artikel politik"), so the title names them.
        searchTitle: tArticles("category-search-title", {
          category: model.title,
        }),
        nextSearch: Option.getOrNull(getArticleNextSearch(catalog)),
        routeSlug: model.route,
      },
    });
  }
);

/** Runs the article index read at the server-function boundary. */
export const readArticleIndexHandler = serverHandler(readArticleIndexPage);

/** Runs the article category read at the server-function boundary. */
export const readArticleCategoryHandler = serverHandler(
  readArticleCategoryPage
);
