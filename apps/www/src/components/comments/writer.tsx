import { useAction, useMutation } from "@confect/react";
import { ArrowUp02Icon, Image01Icon } from "@hugeicons/core-free-icons";
import comments from "@repo/backend/confect/_generated/refs/comments";
import { COMMENT_PHOTO_LIMIT } from "@repo/backend/confect/comments/photo";
import { readCommentText } from "@repo/backend/confect/comments/text";
import { LEARNER_TEXT_MAX_LENGTH } from "@repo/backend/confect/writing/text";
import {
  LearnerEditor,
  useInsertText,
} from "@repo/design-system/components/editor/learner";
import { RichEditorControl } from "@repo/design-system/components/editor/tools";
import { Button } from "@repo/design-system/components/ui/button";
import { HugeIcons } from "@repo/design-system/components/ui/huge-icons";
import { toast } from "@repo/design-system/lib/toast/notify";
import { ImageType } from "@repo/editor/upload";
import { randomUuid } from "@repo/utilities/uuid";
import { Array as Arr, Effect, Number as Num, Result } from "effect";
import type { ReactNode } from "react";
import { useEffect, useRef } from "react";
import { useTranslations } from "use-intl";
import {
  generationOf,
  isPhotoReady,
  photosOf,
  textOf,
} from "@/components/comments/draft";
import { useCommentDraft } from "@/components/comments/provider";
import { useComposerKey } from "@/components/comments/scope";
import { PhotoTray } from "@/components/comments/tray";
import { uploadPhoto } from "@/components/comments/upload";
import {
  EmojiPopover,
  EmojiTrigger,
} from "@/components/tenant/classes/forum/chooser";
import { loadGlyphs } from "@/components/tenant/classes/forum/chunk";
import { useDocumentLabels } from "@/lib/editor/labels";

/**
 * The open composer of a comment, a reply or an edit, as a chat's: its photos over the text, the formats of learner
 * text in the bar under it, then an emoji, a photo and the composer's own actions (`children`) at the bar's end, such
 * as Send, or Cancel and Save. Mod-Enter submits once the composer is ready, Escape closes it. A photo chosen,
 * pasted or dropped goes into the tray and uploads at once, at most four. The words and the photos live in the
 * list's draft under the composer's key (`ComposerKeyContext`), so a reply composer that closes keeps them.
 */
export function CommentWriter({
  autoFocus,
  children,
  label,
  onClose,
  onSubmit,
}: {
  autoFocus: boolean;
  children: ReactNode;
  /** The accessible name of the text. */
  label: string;
  onClose: () => void;
  onSubmit: () => void;
}) {
  const t = useTranslations("Comments");
  const labels = useDocumentLabels();
  const composerKey = useComposerKey();
  const text = useCommentDraft((draft) => textOf(draft, composerKey));
  const generation = useCommentDraft((draft) =>
    generationOf(draft, composerKey)
  );
  const write = useCommentDraft((draft) => draft.write);
  const addFiles = useAddPhotos();
  const ready = useComposerReady();

  // The composer opened on the learner's intent, so its emoji load now, and the chooser opens at the first press.
  useEffect(() => {
    Effect.runFork(loadGlyphs);
  }, []);

  return (
    <div className="flex min-w-0 flex-1 flex-col">
      <PhotoTray />
      <LearnerEditor
        autoFocus={autoFocus}
        defaultValue={text}
        key={generation}
        label={label}
        labels={{ ...labels.toolbar, formulaEdit: labels.formulaEdit }}
        limit={LEARNER_TEXT_MAX_LENGTH}
        onChange={(markdown) => write(composerKey, markdown)}
        onClose={onClose}
        onFiles={addFiles}
        onRefuse={() => toast.error({ title: "comment-paste-refused.title" })}
        onSubmit={() => {
          if (ready) {
            onSubmit();
          }
        }}
        placeholder={t("add-comment-placeholder")}
      >
        <EmojiButton />
        <PhotoButton onFiles={addFiles} />
        {children}
      </LearnerEditor>
    </div>
  );
}

/**
 * Whether the surrounding composer can go out: its words are a comment's, or it carries a photo, and the server
 * holds every photo of its tray.
 */
export function useComposerReady() {
  const composerKey = useComposerKey();
  const text = useCommentDraft((draft) => textOf(draft, composerKey));
  const photos = useCommentDraft((draft) => photosOf(draft, composerKey));
  return (
    Result.isSuccess(readCommentText(text, photos.length)) &&
    Arr.every(photos, isPhotoReady)
  );
}

/** The Send button of a new comment or a reply, ready once the composer is. */
export function SendButton({ onSend }: { onSend: () => void }) {
  const tCommon = useTranslations("Common");
  const ready = useComposerReady();

  return (
    <Button
      disabled={!ready}
      onClick={onSend}
      size="icon-sm"
      tooltip={tCommon("send")}
      type="button"
    >
      <HugeIcons icon={ArrowUp02Icon} />
    </Button>
  );
}

/** The emoji of a comment: the forum's searchable chooser, whose pick goes in at the caret. */
function EmojiButton() {
  const tCommon = useTranslations("Common");
  const insert = useInsertText();

  return (
    <EmojiPopover onPick={insert} side="top">
      <EmojiTrigger
        render={
          <Button
            size="icon-sm"
            tooltip={tCommon("emoji")}
            type="button"
            variant="ghost"
          />
        }
      />
    </EmojiPopover>
  );
}

/** The photo control: it opens the file picker, and the chosen photos go into the tray. */
function PhotoButton({
  onFiles,
}: {
  onFiles: (files: readonly File[]) => void;
}) {
  const t = useTranslations("Comments");
  const picker = useRef<HTMLInputElement>(null);

  return (
    <>
      <RichEditorControl
        icon={Image01Icon}
        label={t("photo-add")}
        onClick={() => picker.current?.click()}
      />
      <input
        accept={Arr.join(ImageType.literals, ",")}
        aria-hidden
        className="hidden"
        multiple
        onChange={(event) => {
          onFiles(Arr.fromIterable(event.target.files ?? []));
          event.target.value = "";
        }}
        ref={picker}
        tabIndex={-1}
        type="file"
      />
    </>
  );
}

/**
 * Adds files to the surrounding composer's tray, up to four photos in all, each shown at once from this device and
 * uploaded on its own fiber. A photo the server refuses stays in the tray marked, and the learner hears why.
 * The steps are a pipe, since the React Compiler does not compile a generator inside a hook.
 */
function useAddPhotos() {
  const composerKey = useComposerKey();
  const room = useCommentDraft(
    (draft) => COMMENT_PHOTO_LIMIT - photosOf(draft, composerKey).length
  );
  const addPhotos = useCommentDraft((draft) => draft.addPhotos);
  const placePhoto = useCommentDraft((draft) => draft.placePhoto);
  const reserve = useMutation(comments.files.reserve);
  const register = useAction(comments.files.register);

  return (files: readonly File[]) => {
    const taken = Arr.take(files, Num.max(room, 0));
    if (taken.length < files.length) {
      toast.error({ title: "comment-photo-limit.title" });
    }
    Arr.forEach(taken, (file) => {
      Effect.runFork(
        randomUuid.pipe(
          Effect.tap((key) =>
            Effect.sync(() =>
              addPhotos(composerKey, [
                {
                  height: 0,
                  key,
                  preview: URL.createObjectURL(file),
                  state: { _tag: "Uploading" },
                  width: 0,
                },
              ])
            )
          ),
          Effect.flatMap((key) =>
            uploadPhoto(
              file,
              (bytes, contentType) =>
                reserve({ byteSize: bytes.size, contentType }),
              register
            ).pipe(
              Effect.matchEffect({
                onFailure: () =>
                  Effect.sync(() => {
                    placePhoto(composerKey, key, {
                      state: { _tag: "Refused" },
                    });
                    toast.error({ title: "comment-photo-refused.title" });
                  }),
                onSuccess: ({ height, upload, width }) =>
                  Effect.sync(() =>
                    placePhoto(composerKey, key, {
                      height,
                      state: { _tag: "Uploaded", upload },
                      width,
                    })
                  ),
              })
            )
          )
        )
      );
    });
  };
}
