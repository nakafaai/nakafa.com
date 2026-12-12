import {
  FunctionImpl,
  GroupImpl,
} from "@repo/backend/confect/_generated/server";
import { routeProgram } from "@repo/backend/confect/contentRelease/proof/routes";
import spec from "@repo/backend/confect/contentRelease/proof/routes.spec";
import { Effect, Layer } from "effect";

const routes = FunctionImpl.make(
  spec,
  "routes",
  Effect.fn("contentRelease.proof.routes.routes")(function* (args) {
    return yield* routeProgram(args.releaseId, args.cursor);
  })
);
export default GroupImpl.make(spec).pipe(
  Layer.provide(routes),
  GroupImpl.finalize
);
