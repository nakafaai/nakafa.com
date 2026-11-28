import { useMutation } from "@confect/react";
import comments from "@repo/backend/confect/_generated/refs/comments";
import { Button } from "@repo/design-system/components/ui/button";
import { toast } from "@repo/design-system/lib/toast/notify";
import { Array as Arr, DateTime, Effect } from "effect";
import { useTranslations } from "use-intl";
import {
  EDIT_KEY,
  keptOf,
  photosOf,
  shownPhotos,
  textOf,
  uploadsOf,
} from "@/components/comments/draft";
import { editInLists } from "@/components/comments/mutation";
import { useCommentDraft } from "@/components/comments/provider";
import { ComposerKeyContext, useRowComment } from "@/components/comments/scope";
import { CommentWriter, useComposerReady } from "@/components/comments/writer";
import { reportClientException } from "@/lib/analytics/client";

/**
 * The edit of the row's comment, in place of its text: the composer of a new comment, with the comment's words and
 * photos in it, so a learner changes both as they wrote them, an emoji and new photos included. Save shows the new
 * comment at once, marked edited, while the server saves it; a refusal puts the old one back and says so. Cancel and
 * Escape leave the comment as it was, and delete the uploads of the photos the edit added.
 */
export function CommentEdit() {
  const t = useTranslations("Comments");
  const tCommon = useTranslations("Common");
  const comment = useRowComment();
  const text = useCommentDraft((draft) => textOf(draft, EDIT_KEY));
  const photos = useCommentDraft((draft) => photosOf(draft, EDIT_KEY));
  const edit = useCommentDraft((draft) => draft.edit);
  const save = useMutation(comments.mutations.editComment);
  const withdraw = useMutation(comments.files.withdraw);
  const keep = keptOf(photos);
  const uploads = uploadsOf(photos);
  const fresh = Arr.filter(photos, (photo) => photo.state._tag !== "Posted");

  /** Leaves the comment as it was: the edit closes, and the photos it added let their uploads go. */
  function cancel() {
    edit(null);
    Arr.forEach(fresh, (photo) => URL.revokeObjectURL(photo.preview));
    Arr.forEach(uploads, (uploadId) =>
      Effect.runFork(Effect.tryPromise(() => withdraw({ uploadId })))
    );
  }

  /** Closes the edit and saves the new words and photos, when they changed. */
  function confirm() {
    edit(null);
    const unchanged =
      text === comment.text &&
      Arr.isReadonlyArrayEmpty(uploads) &&
      keep.length === comment.photos.length &&
      Arr.every(keep, (place, index) => place === index);
    if (unchanged) {
      return;
    }
    const saving = save.withOptimisticUpdate(
      editInLists({
        editedAt: DateTime.toEpochMillis(DateTime.nowUnsafe()),
        photos: shownPhotos(photos, comment.photos),
      })
    );
    Effect.runPromise(
      Effect.tryPromise(() =>
        saving({ commentId: comment._id, keep, text, uploads })
      ).pipe(
        Effect.flatMap(Effect.fromResult),
        Effect.matchEffect({
          onSuccess: () =>
            Effect.sync(() =>
              Arr.forEach(fresh, (photo) => URL.revokeObjectURL(photo.preview))
            ),
          onFailure: (error) =>
            reportClientException(error, {
              source: "components/comments/edit",
            }).pipe(
              Effect.andThen(
                Effect.sync(() => {
                  toast.error({
                    description: "action-error.description",
                    title: "action-error.title",
                  });
                })
              )
            ),
        })
      )
    );
  }

  return (
    <div className="py-1">
      <ComposerKeyContext value={EDIT_KEY}>
        <CommentWriter
          autoFocus
          label={t("edit-label")}
          onClose={cancel}
          onSubmit={confirm}
        >
          <Button onClick={cancel} size="sm" type="button" variant="ghost">
            {tCommon("cancel")}
          </Button>
          <SaveButton onSave={confirm} />
        </CommentWriter>
      </ComposerKeyContext>
    </div>
  );
}

/** The Save button of the edit, ready once the edited comment is. */
function SaveButton({ onSave }: { onSave: () => void }) {
  const tCommon = useTranslations("Common");
  const ready = useComposerReady();

  return (
    <Button disabled={!ready} onClick={onSave} size="sm" type="button">
      {tCommon("save")}
    </Button>
  );
}
