import { Schema } from "effect";

/** Bounded article taxonomy returned to the protected agent transport. */
export const agentArticleTaxonomyValidator = Schema.Struct({
  categories: Schema.String.pipe(Schema.Array, Schema.mutable),
  managed: Schema.Boolean,
});
