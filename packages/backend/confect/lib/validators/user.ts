import { Id as IdSchema } from "@repo/backend/confect/_generated/id";
import { UserPicture } from "@repo/backend/confect/users/picture";
import { MascotCode } from "@repo/mascot/code";
import { Schema } from "effect";
/** Shared public-safe user snapshot validator for joined response payloads. */
export const userDataValidator = Schema.Struct({
  _id: IdSchema("users"),
  name: Schema.String,
  email: Schema.String,
  image: Schema.String.pipe(Schema.NullOr, Schema.optionalKey),
  mascot: MascotCode,
  picture: Schema.optionalKey(UserPicture),
});
