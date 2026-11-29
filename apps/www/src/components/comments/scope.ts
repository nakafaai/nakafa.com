import { useRequired } from "@repo/design-system/hooks/required";
import { createContext } from "react";
import type { ComposerKey } from "@/components/comments/draft";
import type { CommentRow, RowComment } from "@/components/comments/state";

/** The comment of the row around its parts: its text, its photos, its menu and its like. */
export const RowCommentContext = createContext<RowComment | null>(null);

/** Reads the comment of the surrounding row. */
export function useRowComment() {
  return useRequired(RowCommentContext, "useRowComment");
}

/**
 * Where a list of comments stands: under a page, where a comment and its replies read as one thread with
 * no hairlines, or on a profile, whose rows each end with one.
 */
export const CommentsPlaceContext = createContext<"page" | "profile">(
  "profile"
);

/** The comment a composer below answers: a reply composer's target, and none for the list's own composer. */
export const ComposerAnswersContext = createContext<CommentRow | null>(null);

/**
 * The composer the parts of an open composer write to: its words, its tray, its emoji and its photos. The list's
 * composer, a reply's and an edit's each provide their own key.
 */
export const ComposerKeyContext = createContext<ComposerKey | null>(null);

/** Reads the key of the surrounding composer. */
export function useComposerKey() {
  return useRequired(ComposerKeyContext, "useComposerKey");
}
