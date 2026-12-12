import {
  FunctionImpl,
  GroupImpl,
} from "@repo/backend/confect/_generated/server";
import {
  compactProgram,
  runProgram,
} from "@repo/backend/confect/contentRelease/compact";
import spec from "@repo/backend/confect/contentRelease/compact.spec";
import { Effect, Layer } from "effect";

const page = FunctionImpl.make(
  spec,
  "page",
  Effect.fn("contentRelease.compact.page")(function* () {
    return yield* compactProgram();
  })
);
const run = FunctionImpl.make(
  spec,
  "run",
  Effect.fn("contentRelease.compact.run")(function* () {
    return yield* runProgram();
  })
);
export default GroupImpl.make(spec).pipe(
  Layer.provide(page),
  Layer.provide(run),
  GroupImpl.finalize
);
