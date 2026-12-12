import {
  FunctionImpl,
  GroupImpl,
} from "@repo/backend/confect/_generated/server";
import spec from "@repo/backend/confect/contentRelease/runtime/publication/internal.spec";
import { publicationLayer } from "@repo/backend/content/publication/confect";
import {
  resolvePublicRoute,
  resolvePublicRoutes,
} from "@repo/backend/content/publication/public";
import { Effect, Layer } from "effect";

/** Returns one public artifact only to the server-authenticated HTTP adapter. */
const read = FunctionImpl.make(
  spec,
  "read",
  Effect.fn("contentRelease.runtime.publication.internal.read")(
    function* (args) {
      return yield* resolvePublicRoute(args.appLocale, args.publicPath).pipe(
        Effect.provide(publicationLayer)
      );
    }
  )
);
const readBatch = FunctionImpl.make(
  spec,
  "readBatch",
  Effect.fn("contentRelease.runtime.publication.internal.readBatch")(
    function* (args) {
      return yield* resolvePublicRoutes(args.requests).pipe(
        Effect.provide(publicationLayer)
      );
    }
  )
);
export default GroupImpl.make(spec).pipe(
  Layer.provide(read),
  Layer.provide(readBatch),
  GroupImpl.finalize
);
