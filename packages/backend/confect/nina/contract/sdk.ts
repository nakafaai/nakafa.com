import { asSchema, jsonSchema } from "ai";
import type { JsonSchema } from "effect";
import { Schema, Struct } from "effect";

/** Converts an Effect schema into an AI SDK schema with Effect validation. */
export const createEffectSchema = <A, I>(
  schema: Schema.Codec<A, I, never, never>,
  modelSchema?: JsonSchema.JsonSchema
) => {
  const standardSchema = schema.pipe(
    Schema.toStandardJSONSchemaV1,
    Schema.toStandardSchemaV1
  );
  const aiSchema = asSchema(standardSchema);
  if (modelSchema === undefined) {
    return aiSchema;
  }
  return jsonSchema<A>(modelSchema, Struct.pick(aiSchema, ["validate"]));
};
