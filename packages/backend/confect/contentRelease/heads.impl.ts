import {
  FunctionImpl,
  GroupImpl,
} from "@repo/backend/confect/_generated/server";
import { headPageProgram } from "@repo/backend/confect/contentRelease/heads";
import spec from "@repo/backend/confect/contentRelease/heads.spec";
import { Effect, Layer } from "effect";

/** Decodes one bounded active-head request into the exact shared contract. */
const page = FunctionImpl.make(
  spec,
  "page",
  Effect.fn("contentRelease.heads.page")(function* (args) {
    return yield* headPageProgram(args);
  })
);
export default GroupImpl.make(spec).pipe(
  Layer.provide(page),
  GroupImpl.finalize
);
