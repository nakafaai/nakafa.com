import { createServerFn } from "@tanstack/react-start";
import { Schema } from "effect";

/** The locale, category slug, and article slug of one published article route. */
export const ArticleInput = Schema.Struct({
  category: Schema.String,
  locale: Schema.String,
  slug: Schema.String,
});

/**
 * Reads one published article for a loader. The handler lives in the server
 * module so the browser bundle never carries its publication reads.
 */
export const readArticleFn = createServerFn({ method: "GET" })
  .validator(Schema.toStandardSchemaV1(ArticleInput))
  .handler(async (options) => {
    const { readArticleHandler } = await import(
      "@/lib/content/article/read.server"
    );
    return readArticleHandler(options);
  });
