import type { GenericId } from "@confect/core";
import { DatabaseWriter } from "@repo/backend/confect/_generated/services";
import commentsTable from "@repo/backend/confect/_generated/tables/comments";
import { CommentWriteError } from "@repo/backend/confect/comments/errors";
import type { CommentEdit } from "@repo/backend/confect/comments/mutations.spec";
import type { CommentPhoto } from "@repo/backend/confect/comments/photo";
import { COMMENT_PHOTO_LIMIT } from "@repo/backend/confect/comments/photo";
import { takeUploads } from "@repo/backend/confect/comments/post";
import { spendCommentWrite } from "@repo/backend/confect/comments/rate";
import type { CommentDoc } from "@repo/backend/confect/comments/rows";
import {
  readCommentText,
  TEXT_REFUSAL_MESSAGE,
} from "@repo/backend/confect/comments/text";
import { Array as Arr, Clock, Effect, Result, Struct } from "effect";

/**
 * The photos a comment keeps through an edit, in the order the learner left them, each named once by its
 * place among the comment's photos. A place the comment does not have stops the edit.
 */
const keptPhotos = Effect.fn("comments.edit.keptPhotos")(function* (
  photos: readonly (typeof CommentPhoto.Type)[],
  keep: readonly number[]
) {
  return yield* Effect.forEach(Arr.dedupe(keep), (place) =>
    Effect.fromOption(Arr.get(photos, place)).pipe(
      Effect.mapError(
        () =>
          new CommentWriteError({
            code: "COMMENT_UPLOAD_GONE",
            message: "A photo of the comment is gone.",
          })
      )
    )
  );
});

/** Whether an edit keeps every photo of the comment where it stands and adds none. */
const keepsPhotos = (
  photos: readonly (typeof CommentPhoto.Type)[],
  edit: typeof CommentEdit.Type
) =>
  Arr.isReadonlyArrayEmpty(edit.uploads) &&
  edit.keep.length === photos.length &&
  Arr.every(edit.keep, (place, index) => place === index);

/**
 * Changes a learner's own comment: its Markdown, the photos it keeps and the new photos after them, at
 * most `COMMENT_PHOTO_LIMIT` in all, and marks when. An edit that changes nothing writes nothing. The
 * comment trigger deletes the files of the photos the edit leaves out.
 */
export const editOwnComment = Effect.fn("comments.edit")(function* (
  userId: GenericId.GenericId<"users">,
  comment: CommentDoc,
  edit: typeof CommentEdit.Type
) {
  const photos = comment.photos ?? [];
  const kept = yield* keptPhotos(photos, edit.keep);
  if (kept.length + edit.uploads.length > COMMENT_PHOTO_LIMIT) {
    return yield* new CommentWriteError({
      code: "COMMENT_PHOTO_LIMIT",
      message: `A comment carries at most ${COMMENT_PHOTO_LIMIT} photos.`,
    });
  }
  const text = readCommentText(edit.text, kept.length + edit.uploads.length);
  if (Result.isFailure(text)) {
    return yield* new CommentWriteError({
      code: text.failure,
      message: TEXT_REFUSAL_MESSAGE,
    });
  }
  if (text.success === comment.text && keepsPhotos(photos, edit)) {
    return;
  }
  yield* spendCommentWrite("commentWrite", userId);
  const added = yield* takeUploads(userId, edit.uploads);
  const next = Arr.appendAll(kept, added);
  yield* (yield* DatabaseWriter)
    .table(commentsTable)
    .replace(comment._id, {
      ...Struct.omit(comment, ["_creationTime", "_id", "photos"]),
      editedAt: yield* Clock.currentTimeMillis,
      text: text.success,
      ...(Arr.isReadonlyArrayNonEmpty(next) ? { photos: next } : {}),
    })
    .pipe(Effect.orDie);
});
