import {
  FunctionImpl,
  GroupImpl,
} from "@repo/backend/confect/_generated/server";
import { pageProgram } from "@repo/backend/confect/contentRelease/proof/catalog";
import spec from "@repo/backend/confect/contentRelease/proof/catalog.spec";
import { Effect, Layer } from "effect";

const page = FunctionImpl.make(
  spec,
  "page",
  Effect.fn("contentRelease.proof.catalog.page")(function* (args) {
    return yield* pageProgram(args.releaseId, args.cursor);
  })
);
export default GroupImpl.make(spec).pipe(
  Layer.provide(page),
  GroupImpl.finalize
);
