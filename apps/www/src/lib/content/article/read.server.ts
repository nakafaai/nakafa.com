import { PublicPathSchema } from "@nakafa/aksara-contracts/ids";
import { ArticleRouteSlugSchema } from "@nakafa/aksara-contracts/projection/article";
import { loadLocaleMessages } from "@repo/internationalization/src/messages";
import { Effect, Option, Schema } from "effect";
import { createTranslator } from "use-intl/core";
import { getArticlePublication } from "@/lib/content/article/publication";
import type { ArticleInput } from "@/lib/content/article/read.functions";
import { outcome } from "@/lib/content/outcome";
import { getAksaraUrl } from "@/lib/content/repository";
import { getLlmsMarkdownPath } from "@/lib/llms/format";
import { getLocaleOrThrow } from "@/lib/routing/locale/address";
import { createResolvedRouteAlternates } from "@/lib/seo/alternates";
import { resolveSEOMetadata } from "@/lib/seo/generator";
import { toHeadAlternates } from "@/lib/seo/head";
import { serverHandler } from "@/lib/server/fn";

/**
 * Reads one published article from the active release: its metadata for the
 * head, its headings, and the source links for the shell. A route that the
 * publication does not hold, or a malformed route, is a 404.
 */
export const readArticlePage = Effect.fn("www.articles.article.read")(
  function* (data: typeof ArticleInput.Type) {
    const locale = getLocaleOrThrow(data.locale);
    if (
      !(
        Schema.is(ArticleRouteSlugSchema)(data.category) &&
        Schema.is(ArticleRouteSlugSchema)(data.slug)
      )
    ) {
      return outcome("NotFound", {});
    }
    const publicPath = PublicPathSchema.make(
      `articles/${data.category}/${data.slug}`
    );
    const publication = yield* getArticlePublication(locale, publicPath);
    if (Option.isNone(publication)) {
      return outcome("NotFound", {});
    }
    const { model, published } = publication.value;
    const filePath = `/${publicPath}`;
    const [seo, messages] = yield* Effect.all(
      [
        resolveSEOMetadata(
          {
            type: "article",
            categoryLabel: model.projection.categoryTitle,
            data: {
              title: model.projection.metadata.title,
              description: model.projection.metadata.description,
              subject: undefined,
            },
          },
          locale
        ),
        Effect.promise(() => loadLocaleMessages(locale)),
      ],
      { concurrency: "unbounded" }
    );
    const tCommon = createTranslator({
      locale,
      messages,
      namespace: "Common",
    });
    const categoryLabel = published.categoryTitle;

    return outcome("Found", {
      page: {
        alternates: toHeadAlternates(
          createResolvedRouteAlternates(model.projection, model.alternates)
        ),
        body: published.body,
        category: data.category,
        categoryLabel,
        content: published.sourceRevision ? undefined : published.rawMdx,
        contentId: published.contentId,
        copySourceUrl: published.sourceRevision
          ? getLlmsMarkdownPath({ locale, publicPath })
          : null,
        description: seo.description,
        filePath,
        headings: published.headings,
        labels: {
          articles: tCommon("articles"),
          home: tCommon("home"),
          onThisPage: tCommon("on-this-page"),
        },
        locale,
        metadata: published.metadata,
        publicPath,
        references: published.references,
        sourceUrl: published.sourceRevision
          ? getAksaraUrl({
              path: published.sourcePath,
              revision: published.sourceRevision,
            })
          : null,
        title: seo.title,
      },
    });
  }
);

/** Runs the published article read at the server-function boundary. */
export const readArticleHandler = serverHandler(readArticlePage);
