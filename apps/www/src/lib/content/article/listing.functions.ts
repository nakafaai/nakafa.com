import { createServerFn } from "@tanstack/react-start";
import { Schema } from "effect";
import { ArticlePageSearchSchema } from "@/lib/content/article/query";

/** The locale and pagination cursor of the articles index route. */
export const ArticleIndexInput = Schema.Struct({
  ...ArticlePageSearchSchema.fields,
  locale: Schema.String,
});

/** The locale, category slug, and pagination cursor of one article category route. */
export const ArticleCategoryInput = Schema.Struct({
  ...ArticlePageSearchSchema.fields,
  category: Schema.String,
  locale: Schema.String,
});

/**
 * Reads the article categories of one locale for a loader. The handler lives
 * in the server module so the browser bundle never carries its catalog reads.
 */
export const readArticleIndexFn = createServerFn({ method: "GET" })
  .validator(Schema.toStandardSchemaV1(ArticleIndexInput))
  .handler(async (options) => {
    const { readArticleIndexHandler } = await import(
      "@/lib/content/article/listing.server"
    );
    return readArticleIndexHandler(options);
  });

/**
 * Reads one article category and its requested page for a loader. The handler
 * lives in the server module so the browser bundle never carries its catalog reads.
 */
export const readArticleCategoryFn = createServerFn({ method: "GET" })
  .validator(Schema.toStandardSchemaV1(ArticleCategoryInput))
  .handler(async (options) => {
    const { readArticleCategoryHandler } = await import(
      "@/lib/content/article/listing.server"
    );
    return readArticleCategoryHandler(options);
  });
