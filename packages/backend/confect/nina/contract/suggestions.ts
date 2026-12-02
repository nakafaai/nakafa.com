import { Schema } from "effect";

export const NinaSuggestions = Schema.Trim.check(
  Schema.isMinLength(1),
  Schema.isMaxLength(300)
)
  .pipe(Schema.Array, Schema.mutable)
  .check(Schema.isBetweenLength(1, 5));
