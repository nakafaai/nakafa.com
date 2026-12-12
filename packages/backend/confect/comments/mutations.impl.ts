import type { Id } from "@repo/backend/confect/_generated/id";
import {
  FunctionImpl,
  GroupImpl,
} from "@repo/backend/confect/_generated/server";
import {
  DatabaseReader,
  DatabaseWriter,
} from "@repo/backend/confect/_generated/services";
import commentReportsTable from "@repo/backend/confect/_generated/tables/commentReports";
import commentsTable from "@repo/backend/confect/_generated/tables/comments";
import { requireAuth } from "@repo/backend/confect/auth/session";
import { editOwnComment } from "@repo/backend/confect/comments/edit";
import { CommentWriteError } from "@repo/backend/confect/comments/errors";
import {
  addCommentLike,
  takeBackCommentLike,
} from "@repo/backend/confect/comments/likes";
import spec from "@repo/backend/confect/comments/mutations.spec";
import { postComment } from "@repo/backend/confect/comments/post";
import { spendCommentWrite } from "@repo/backend/confect/comments/rate";
import { findComment } from "@repo/backend/confect/comments/rows";
import atomic from "@repo/backend/confect/middleware/atomic.impl";
import sessionMiddleware from "@repo/backend/confect/middleware/session.impl";
import { Clock, Effect, Layer } from "effect";

/** The comment with this id. A missing comment gives the same answer to every learner. */
const readComment = Effect.fn("comments.mutations.readComment")(function* (
  commentId: Id<"comments">
) {
  const comment = yield* findComment(commentId);
  if (comment === null) {
    return yield* new CommentWriteError({
      code: "COMMENT_NOT_FOUND",
      message: "Comment not found.",
    });
  }
  return comment;
});

/** The comment with this id, when the learner wrote it. Another learner's comment is refused. */
const readOwnComment = Effect.fn("comments.mutations.readOwnComment")(
  function* (commentId: Id<"comments">, userId: Id<"users">) {
    const comment = yield* readComment(commentId);
    if (comment.userId !== userId) {
      return yield* new CommentWriteError({
        code: "FORBIDDEN",
        message: "You can only change your own comments.",
      });
    }
    return comment;
  }
);

const addComment = FunctionImpl.make(
  spec,
  "addComment",
  Effect.fn("comments.mutations.addComment")(function* (args) {
    const user = yield* requireAuth();
    yield* spendCommentWrite("commentWrite", user.appUser._id);
    return yield* postComment(user.appUser._id, args);
  })
);

/** Changes a learner's own comment: its Markdown, the photos it keeps, and the new photos it adds. */
const editComment = FunctionImpl.make(
  spec,
  "editComment",
  Effect.fn("comments.mutations.editComment")(function* (args) {
    const user = yield* requireAuth();
    const comment = yield* readOwnComment(args.commentId, user.appUser._id);
    yield* editOwnComment(user.appUser._id, comment, args);
    return null;
  })
);

const likeComment = FunctionImpl.make(
  spec,
  "likeComment",
  Effect.fn("comments.mutations.likeComment")(function* (args) {
    const user = yield* requireAuth();
    const comment = yield* readComment(args.commentId);
    yield* spendCommentWrite("commentLike", user.appUser._id);
    yield* addCommentLike(comment, user.appUser._id);
    return null;
  })
);

const unlikeComment = FunctionImpl.make(
  spec,
  "unlikeComment",
  Effect.fn("comments.mutations.unlikeComment")(function* (args) {
    const user = yield* requireAuth();
    const comment = yield* readComment(args.commentId);
    yield* spendCommentWrite("commentLike", user.appUser._id);
    yield* takeBackCommentLike(comment, user.appUser._id);
    return null;
  })
);

/**
 * Reports another learner's comment, once per learner: a second report of the same comment changes
 * nothing. A learner cannot report their own comment, which they edit or delete instead.
 */
const reportComment = FunctionImpl.make(
  spec,
  "reportComment",
  Effect.fn("comments.mutations.reportComment")(function* (args) {
    const user = yield* requireAuth();
    const comment = yield* readComment(args.commentId);
    if (comment.userId === user.appUser._id) {
      return yield* new CommentWriteError({
        code: "FORBIDDEN",
        message: "You cannot report your own comment.",
      });
    }
    const existing = yield* (yield* DatabaseReader)
      .table(commentReportsTable)
      .get("by_commentId_and_userId", comment._id, user.appUser._id)
      .pipe(
        Effect.catchTag("GetByIndexFailure", () => Effect.succeed(null)),
        Effect.orDie
      );
    if (existing !== null) {
      return null;
    }
    yield* spendCommentWrite("commentReport", user.appUser._id);
    yield* (yield* DatabaseWriter)
      .table(commentReportsTable)
      .insert({
        commentId: comment._id,
        createdAt: yield* Clock.currentTimeMillis,
        reason: args.reason,
        userId: user.appUser._id,
      })
      .pipe(Effect.orDie);
    return null;
  })
);

/**
 * Deletes a learner's own comment. The trigger deletes its photos, and its cleanup removes its likes and
 * reports, and its replies with it when it is top-level.
 */
const deleteComment = FunctionImpl.make(
  spec,
  "deleteComment",
  Effect.fn("comments.mutations.deleteComment")(function* (args) {
    const user = yield* requireAuth();
    const comment = yield* readOwnComment(args.commentId, user.appUser._id);
    yield* (yield* DatabaseWriter).table(commentsTable).delete(comment._id);
    return null;
  })
);

export default GroupImpl.make(spec).pipe(
  Layer.provide(addComment),
  Layer.provide(editComment),
  Layer.provide(likeComment),
  Layer.provide(unlikeComment),
  Layer.provide(reportComment),
  Layer.provide(deleteComment),
  Layer.provide(atomic),
  Layer.provide(sessionMiddleware),
  GroupImpl.finalize
);
