import { env } from "cloudflare:workers";
import { SITE_ORIGIN } from "@repo/seo/origin";
import { Effect, Option, Record as Rec, Schema } from "effect";
import { MovedMapJson } from "@/lib/routing/public/moved";
import { hasStaticRelease } from "@/lib/routing/release";

/** The release holds no readable moved map at a path: a defect of its build, never a reader's miss. */
export class MovedMapUnavailable extends Schema.TaggedError<
  MovedMapUnavailable,
  { readonly brand: unique symbol }
>()("MovedMapUnavailable", {
  path: Schema.String,
  status: Schema.optionalKey(Schema.Int),
}) {}

/**
 * The public path that the moved map at `mapPath` names for one old address
 * (`readMovedMaps`), or none when the map does not name it. It is one asset read
 * and no Convex read, so an old link costs the Worker almost nothing. A
 * prerender and a development server bind no assets, so they move nothing.
 */
export const readMovedPath = Effect.fn("www.routing.moved.path")(function* (
  mapPath: string,
  key: string
) {
  if (!hasStaticRelease()) {
    return Option.none<string>();
  }
  const file = yield* Effect.promise(() =>
    env.ASSETS.fetch(new Request(new URL(mapPath, SITE_ORIGIN)))
  );
  if (!file.ok) {
    return yield* new MovedMapUnavailable({
      path: mapPath,
      status: file.status,
    });
  }
  const map = yield* Effect.promise(() => file.text()).pipe(
    Effect.flatMap(Schema.decodeEffect(MovedMapJson)),
    Effect.mapError(() => new MovedMapUnavailable({ path: mapPath }))
  );
  return Rec.get(map, key);
});
