import { createServerFn } from "@tanstack/react-start";
import { Schema } from "effect";

/** The locale of the curriculum chooser, as the route receives it. */
export const CurriculumCatalogInput = Schema.Struct({
  locale: Schema.String,
});

/**
 * Reads the curriculum chooser of one locale for a loader. The handler lives
 * in the server module so the browser bundle never carries its catalog reads.
 */
export const readCurriculumIndexFn = createServerFn({ method: "GET" })
  .validator(Schema.toStandardSchemaV1(CurriculumCatalogInput))
  .handler(async (options) => {
    const { readCurriculumIndexHandler } = await import(
      "@/lib/curriculum/catalog.server"
    );
    return readCurriculumIndexHandler(options);
  });
