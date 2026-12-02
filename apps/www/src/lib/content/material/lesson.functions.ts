import { createServerFn } from "@tanstack/react-start";
import { Schema } from "effect";

/** The locale, subject, topic, and lesson segments of one signed lesson route. */
export const MaterialLessonInput = Schema.Struct({
  lesson: Schema.Array(Schema.String),
  locale: Schema.String,
  subject: Schema.String,
  topic: Schema.String,
});

/**
 * Reads one signed lesson for a loader. The handler lives in the server module
 * so the browser bundle never carries its publication reads.
 */
export const readMaterialFn = createServerFn({ method: "GET" })
  .validator(Schema.toStandardSchemaV1(MaterialLessonInput))
  .handler(async (options) => {
    const { readMaterialHandler } = await import(
      "@/lib/content/material/lesson.server"
    );
    return readMaterialHandler(options);
  });
