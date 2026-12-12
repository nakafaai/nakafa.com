import {
  DatabaseReader,
  DatabaseWriter,
} from "@repo/backend/confect/_generated/services";
import chatsTable from "@repo/backend/confect/_generated/tables/chats";
import ninaUploadsTable from "@repo/backend/confect/_generated/tables/ninaUploads";
import postLikesTable from "@repo/backend/confect/_generated/tables/postLikes";
import postsTable from "@repo/backend/confect/_generated/tables/posts";
import {
  cleanupCommentLikes,
  cleanupCommentReports,
  cleanupComments,
  cleanupCommentUploads,
} from "@repo/backend/confect/auth/cleanup/comments";
import { toUserCleanupError } from "@repo/backend/confect/auth/cleanup/spec";
import { deleteFile } from "@repo/backend/confect/bucket/file";
import { deleteBatch } from "@repo/backend/confect/nina/memory/store";
import { dropPortrait } from "@repo/backend/confect/nina/portrait/store";
import { cleanupReplyRows } from "@repo/backend/confect/notifications/reply";
import { POST_LIKE_CLEANUP_BATCH_SIZE } from "@repo/backend/confect/posts/cleanup";
import {
  removeLike,
  removePostLikeBatch,
} from "@repo/backend/confect/posts/likes";
import { findPost } from "@repo/backend/confect/posts/rows";
import type { Id } from "@repo/backend/convex/_generated/dataModel";
import { Effect, flow, Option } from "effect";

/**
 * Removes one bounded batch of the learner's own likes on posts, and takes each
 * one off the count of the post it was on, so the counts of other learners'
 * posts stay exact.
 */
const cleanupPostLikes = Effect.fn("auth.cleanup.cleanupPostLikes")(
  function* (userId: Id<"users">) {
    const database = yield* DatabaseReader;
    const likes = yield* database
      .table(postLikesTable)
      .index("by_userId", (query) => query.eq("userId", userId))
      .take(POST_LIKE_CLEANUP_BATCH_SIZE)
      .pipe(Effect.orDie);
    for (const like of likes) {
      const post = yield* findPost(like.postId);
      yield* removeLike(like, post);
    }
    return likes.length > 0;
  },
  Effect.catchDefect(flow(toUserCleanupError, Effect.fail))
);

/**
 * Removes one bounded batch of the learner's posts. A post goes only after the
 * likes of it that other learners left, so each pass takes one batch of them,
 * and the post itself goes on the pass that finds none left.
 */
const cleanupPosts = Effect.fn("auth.cleanup.cleanupPosts")(
  function* (userId: Id<"users">) {
    const database = yield* DatabaseReader;
    const writer = yield* DatabaseWriter;
    const post = yield* database
      .table(postsTable)
      .index("by_authorId", (query) => query.eq("authorId", userId))
      .first()
      .pipe(Effect.map(Option.getOrNull), Effect.orDie);
    if (!post) {
      return false;
    }
    if ((yield* removePostLikeBatch(post._id)) > 0) {
      return true;
    }
    yield* writer.table(postsTable).delete(post._id);
    return true;
  },
  Effect.catchDefect(flow(toUserCleanupError, Effect.fail))
);

/** Deletes one chat; its trigger owns the Agent journal cascade. */
const cleanupChats = Effect.fn("auth.cleanup.cleanupChats")(
  function* (userId: Id<"users">) {
    const database = yield* DatabaseReader;
    const writer = yield* DatabaseWriter;
    const chat = yield* database
      .table(chatsTable)
      .index("by_userId", (query) => query.eq("userId", userId))
      .first()
      .pipe(Effect.map(Option.getOrNull), Effect.orDie);
    if (!chat) {
      return false;
    }
    yield* writer.table(chatsTable).delete(chat._id);
    return true;
  },
  Effect.catchDefect(flow(toUserCleanupError, Effect.fail))
);

/** Retires this account's unsent uploads, each with the file its bytes are in (ADR 0028). */
const cleanupNinaUploads = Effect.fn("auth.cleanup.ninaUploads")(
  function* (userId: Id<"users">) {
    const reader = yield* DatabaseReader;
    const writer = yield* DatabaseWriter;
    const uploads = yield* reader
      .table(ninaUploadsTable)
      .index("by_userId_and_expiresAt", (q) => q.eq("userId", userId))
      .take(25)
      .pipe(Effect.orDie);
    for (const upload of uploads) {
      yield* writer
        .table(ninaUploadsTable)
        .delete(upload._id)
        .pipe(Effect.orDie);
      if (upload.state.status === "ready") {
        yield* deleteFile(upload.state.fileId);
      }
    }
    return uploads.length > 0;
  },
  Effect.catchDefect(flow(toUserCleanupError, Effect.fail))
);

/**
 * Deletes one bounded batch of the learner's Nina memories, with their key
 * rows, and the learner's portrait. A capture that lands during the deletion
 * writes a memory and asks for a portrait, and the next pass deletes both.
 */
const cleanupNinaMemory = Effect.fn("auth.cleanup.ninaMemory")(
  function* (userId: Id<"users">) {
    const deleted = yield* deleteBatch(userId);
    const droppedPortrait = yield* dropPortrait(userId);
    return deleted > 0 || droppedPortrait;
  },
  Effect.catchDefect(flow(toUserCleanupError, Effect.fail))
);

/** Deletes one bounded batch of user-authored social and saved content. */
export const cleanupUserSocialData = Effect.fn(
  "auth.cleanup.cleanupUserSocialData"
)(function* (userId: Id<"users">) {
  if (yield* cleanupComments(userId)) {
    return true;
  }
  if (yield* cleanupCommentLikes(userId)) {
    return true;
  }
  if (yield* cleanupCommentReports(userId)) {
    return true;
  }
  if (yield* cleanupCommentUploads(userId)) {
    return true;
  }
  if (yield* cleanupReplyRows(userId)) {
    return true;
  }
  if (yield* cleanupPostLikes(userId)) {
    return true;
  }
  if (yield* cleanupPosts(userId)) {
    return true;
  }
  if (yield* cleanupNinaUploads(userId)) {
    return true;
  }
  if (yield* cleanupNinaMemory(userId)) {
    return true;
  }
  return yield* cleanupChats(userId);
});
