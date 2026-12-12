import { Array as Arr, pipe, String as Str } from "effect";
import type { SourceFile } from "tsrs/ast";
import { isJsxText, isStringLiteral } from "tsrs/ast";
import { nodesBelow } from "#scripts/check/drilling";
import { judgesMarkup } from "#scripts/check/jsx";
import { place } from "#scripts/check/places";

/**
 * A glyph that stands alone between two parts of a text to separate them: a middle
 * dot, a bullet, a bar or a dash with space on both sides, as in "8 sets · 320
 * questions". A middle dot inside a unit or a product, "N·m" or "m·v", has no space.
 */
const LONE_GLYPH = /(?:^|\s)[·•|–—](?:\s|$)/u;

/**
 * A hyphen or a slash with space on both sides and a word beside it, as in "School -
 * Uni" or "100 GB / 1 TB". A ratio of two numbers, `{count} / {limit}`, keeps its slash.
 */
const SPACED_MARK = /\p{L}\s[-/]\s|\s[-/]\s\p{L}/u;

/** A string literal that holds only a spaced separator, the joint a list is joined with. */
const JOINT = /^\s+[·•|/\-–—]\s+$/u;

/** Math between two dollar signs, which writes its own operators. */
const MATH = /\$[^$]*\$/gu;

export const SEPARATOR_RULE =
  "Nakafa never separates the parts of one text with a glyph (·, •, |, a spaced dash or slash): give each part its own element, or join them with words";

/** Whether a text separates its parts with a glyph. Math keeps its operators. */
export function holdsSeparator(text: string) {
  const prose = pipe(text, Str.replaceAll(MATH, ""));
  return LONE_GLYPH.test(prose) || SPACED_MARK.test(prose);
}

/**
 * Reports each separator glyph in the text a JSX module renders: in a JSX text, and
 * in a string literal that holds only a spaced glyph, such as the joint of `Arr.join`.
 */
export function inspectSeparatorSource(file: string, sourceFile: SourceFile) {
  if (!judgesMarkup(file)) {
    return [];
  }
  return Arr.flatMap(nodesBelow(sourceFile), (node) =>
    (isJsxText(node) && holdsSeparator(node.text)) ||
    (isStringLiteral(node) && JOINT.test(node.text))
      ? [`${place(file, sourceFile, node)}: ${SEPARATOR_RULE}.`]
      : []
  );
}
