import { createServerFn } from "@tanstack/react-start";
import { Schema } from "effect";

/** The locale, subject, and topic segments of one signed material topic hub route. */
export const MaterialTopicInput = Schema.Struct({
  locale: Schema.String,
  subject: Schema.String,
  topic: Schema.String,
});

/**
 * Reads one signed material topic pillar hub for a loader. The handler lives
 * in the server module so the browser bundle never carries its publication reads.
 */
export const readMaterialTopicFn = createServerFn({ method: "GET" })
  .validator(Schema.toStandardSchemaV1(MaterialTopicInput))
  .handler(async (options) => {
    const { readMaterialTopicHandler } = await import(
      "@/lib/content/material/topic.server"
    );
    return readMaterialTopicHandler(options);
  });
