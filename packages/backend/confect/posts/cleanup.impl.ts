import postsInternal from "@repo/backend/confect/_generated/refs/posts.server";
import {
  FunctionImpl,
  GroupImpl,
} from "@repo/backend/confect/_generated/server";
import { Scheduler } from "@repo/backend/confect/_generated/services";
import { POST_LIKE_CLEANUP_BATCH_SIZE } from "@repo/backend/confect/posts/cleanup";
import spec from "@repo/backend/confect/posts/cleanup.spec";
import { removePostLikeBatch } from "@repo/backend/confect/posts/likes";
import { Duration, Effect, Layer } from "effect";

const cleanupDeletedPost = FunctionImpl.make(
  spec,
  "cleanupDeletedPost",
  Effect.fn("posts.cleanup.cleanupDeletedPost")(function* (args) {
    const scheduler = yield* Scheduler;
    const removed = yield* removePostLikeBatch(args.postId);
    if (removed < POST_LIKE_CLEANUP_BATCH_SIZE) {
      return null;
    }
    yield* scheduler.runAfter(
      Duration.zero,
      postsInternal.cleanup.cleanupDeletedPost,
      args
    );
    return null;
  })
);

export default GroupImpl.make(spec).pipe(
  Layer.provide(cleanupDeletedPost),
  GroupImpl.finalize
);
