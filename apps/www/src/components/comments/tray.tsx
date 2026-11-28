import { useMutation } from "@confect/react";
import { Alert02Icon, Cancel01Icon } from "@hugeicons/core-free-icons";
import comments from "@repo/backend/confect/_generated/refs/comments";
import { Button } from "@repo/design-system/components/ui/button";
import { HugeIcons } from "@repo/design-system/components/ui/huge-icons";
import { Spinner } from "@repo/design-system/components/ui/spinner";
import { Array as Arr, Effect } from "effect";
import { useTranslations } from "use-intl";
import type { TrayPhoto } from "@/components/comments/draft";
import { photosOf } from "@/components/comments/draft";
import { useCommentDraft } from "@/components/comments/provider";
import { useComposerKey } from "@/components/comments/scope";

/**
 * The photos of the surrounding composer's comment, as small squares over its text: a new one from this device at
 * once, with a spinner while it uploads and a mark when the server refused it, and in an edit the photos the comment
 * already carries. A press takes one out, and deletes a new one's upload. A composer without photos shows nothing.
 */
export function PhotoTray() {
  const composerKey = useComposerKey();
  const photos = useCommentDraft((draft) => photosOf(draft, composerKey));
  if (Arr.isReadonlyArrayEmpty(photos)) {
    return null;
  }
  return (
    <ul className="flex flex-wrap gap-2 pb-2">
      {Arr.map(photos, (photo, index) => (
        <TrayItem index={index} key={photo.key} photo={photo} />
      ))}
    </ul>
  );
}

/** One photo of the tray, with its state and its remove button. */
function TrayItem({
  index,
  photo,
}: {
  index: number;
  photo: typeof TrayPhoto.Type;
}) {
  const composerKey = useComposerKey();
  const t = useTranslations("Comments");
  const tCommon = useTranslations("Common");
  const removePhotos = useCommentDraft((draft) => draft.removePhotos);
  const withdraw = useMutation(comments.files.withdraw);
  const name = t("photo", { number: index + 1 });
  const { state } = photo;

  /**
   * Takes the photo out of the tray. A new photo lets its address on this device go, and deletes its upload once the
   * server holds one; a photo the comment carries leaves it when the edit is saved.
   */
  function remove() {
    removePhotos(composerKey, [photo.key]);
    if (state._tag === "Posted") {
      return;
    }
    URL.revokeObjectURL(photo.preview);
    if (state._tag === "Uploaded") {
      Effect.runFork(
        Effect.tryPromise(() => withdraw({ uploadId: state.upload }))
      );
    }
  }

  return (
    <li className="bg-muted relative size-16 overflow-hidden rounded-lg">
      <img
        alt={name}
        className="size-full object-cover"
        height={64}
        src={photo.preview}
        width={64}
      />
      {state._tag === "Uploading" ? (
        <span className="bg-background/60 absolute inset-0 grid place-items-center">
          <Spinner />
        </span>
      ) : null}
      {state._tag === "Refused" ? (
        <span className="bg-destructive/70 text-destructive-foreground absolute inset-0 grid place-items-center">
          <HugeIcons icon={Alert02Icon} />
        </span>
      ) : null}
      <Button
        className="absolute end-0.5 top-0.5 rounded-full"
        onClick={remove}
        size="icon-sm"
        tooltip={tCommon("media-remove", { name })}
        type="button"
        variant="secondary"
      >
        <HugeIcons icon={Cancel01Icon} />
      </Button>
    </li>
  );
}
