import {
  FunctionImpl,
  GroupImpl,
} from "@repo/backend/confect/_generated/server";
import {
  DatabaseReader,
  DatabaseWriter,
} from "@repo/backend/confect/_generated/services";
import pushSubscriptionsTable from "@repo/backend/confect/_generated/tables/pushSubscriptions";
import { requireAuth } from "@repo/backend/confect/auth/session";
import session from "@repo/backend/confect/middleware/session.impl";
import spec from "@repo/backend/confect/notifications/push.spec";
import { SUBSCRIPTION_LIMIT } from "@repo/backend/confect/notifications/subscription";
import { Array as Arr, Clock, Config, Effect, Layer, Option } from "effect";

/** The stored subscription of an endpoint, whichever account holds it. */
const byEndpoint = Effect.fn("notifications.push.byEndpoint")(function* (
  endpoint: string
) {
  return yield* (yield* DatabaseReader)
    .table(pushSubscriptionsTable)
    .index("by_endpoint", (query) => query.eq("endpoint", endpoint))
    .first()
    .pipe(Effect.orDie);
});

/**
 * Stores the browser's subscription for the signed-in account, or refreshes it
 * when the browser subscribed before, under whichever account. An account keeps
 * at most SUBSCRIPTION_LIMIT browsers, and the oldest one goes first.
 */
const subscribe = FunctionImpl.make(
  spec,
  "subscribe",
  Effect.fn("notifications.push.subscribe")(function* (keys) {
    const { appUser } = yield* requireAuth();
    const writer = (yield* DatabaseWriter).table(pushSubscriptionsTable);
    const createdAt = yield* Clock.currentTimeMillis;
    const existing = yield* byEndpoint(keys.endpoint);
    if (Option.isSome(existing)) {
      yield* writer
        .replace(existing.value._id, {
          ...keys,
          createdAt,
          userId: appUser._id,
        })
        .pipe(Effect.orDie);
      return null;
    }
    const held = yield* (yield* DatabaseReader)
      .table(pushSubscriptionsTable)
      .index("by_userId", (query) => query.eq("userId", appUser._id))
      .take(SUBSCRIPTION_LIMIT)
      .pipe(Effect.orDie);
    yield* Effect.forEach(
      Arr.take(held, held.length - SUBSCRIPTION_LIMIT + 1),
      (oldest) => writer.delete(oldest._id).pipe(Effect.orDie),
      { discard: true }
    );
    yield* writer
      .insert({ ...keys, createdAt, userId: appUser._id })
      .pipe(Effect.orDie);
    return null;
  })
);

/** The deployment's VAPID public key, from `WEB_PUSH_PUBLIC_KEY`, or null while push is not set up. */
const publicKey = FunctionImpl.make(
  spec,
  "publicKey",
  Effect.fn("notifications.push.publicKey")(function* () {
    const key = yield* Config.option(Config.String("WEB_PUSH_PUBLIC_KEY")).pipe(
      Effect.orDie
    );
    return Option.getOrNull(key);
  })
);

export default GroupImpl.make(spec).pipe(
  Layer.provide(publicKey),
  Layer.provide(subscribe),
  Layer.provide(session),
  GroupImpl.finalize
);
