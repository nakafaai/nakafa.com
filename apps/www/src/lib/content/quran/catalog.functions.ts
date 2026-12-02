import { createServerFn } from "@tanstack/react-start";
import { Schema } from "effect";

/** The locale of the Quran index, as the route receives it. */
export const QuranCatalogInput = Schema.Struct({
  locale: Schema.String,
});

/**
 * Reads the surah list of the Quran index for a loader. The handler lives in
 * the server module so the browser bundle never carries its catalog reads.
 */
export const readQuranIndexFn = createServerFn({ method: "GET" })
  .validator(Schema.toStandardSchemaV1(QuranCatalogInput))
  .handler(async (options) => {
    const { readQuranIndexHandler } = await import(
      "@/lib/content/quran/catalog.server"
    );
    return readQuranIndexHandler(options);
  });
