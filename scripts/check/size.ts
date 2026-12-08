import {
  Array as Arr,
  MutableHashMap,
  MutableHashSet,
  MutableList,
  Order,
  pipe,
  String as Str,
} from "effect";
import type { SourceFile } from "tsrs/ast";
import {
  forEachLeadingCommentRange,
  isImportDeclaration,
  isJSDoc,
} from "tsrs/ast";
import { loadsImport } from "#scripts/check/kinds";
import { descendants, isGenerated } from "#scripts/check/source";

/** The most non-JSDoc lines a hand-written module may have. */
const MAXIMUM_LINES = 500;
const LINE_CHAR_PATTERN = /[^\r\n]/gu;
const QUESTION_DATA_PATTERN =
  /^packages\/corpus\/question-bank\/tryout\/(?:[^/]+\/){4,}question-[1-9]\d*\/(?:calibration|item)\.ts$/u;

/**
 * Whether a file is an authored try-out data module (`item.ts` or
 * `calibration.ts`) under the question bank without runtime imports. Those
 * modules are pure constant records whose parser forbids runtime imports, so
 * multi-part items and calibration samples cannot split across files.
 */
function isQuestionDataModule(file: string, sourceFile: SourceFile) {
  return (
    QUESTION_DATA_PATTERN.test(file) &&
    !Arr.some(
      sourceFile.statements,
      (statement) => isImportDeclaration(statement) && loadsImport(statement)
    )
  );
}

/** Collects parsed JSDoc `[start, end]` ranges in source order. */
function jsDocRanges(sourceFile: SourceFile) {
  const sourceText = sourceFile.text;
  const ranges = MutableHashMap.empty<number, number>();
  for (const node of descendants(sourceFile, false)) {
    const docs = node.jsDoc;
    if (docs === undefined) {
      continue;
    }
    for (const doc of Arr.filter(docs, isJSDoc)) {
      const docEnd = doc.getEnd();
      // `doc.getStart(sourceFile)` stops at any leading `//` or `/*` comment
      // before the JSDoc block, so match the individual comment range ending
      // at `docEnd` to exclude only the JSDoc comment itself.
      forEachLeadingCommentRange(sourceText, doc.pos, (start, end) => {
        if (end === docEnd) {
          MutableHashMap.set(ranges, start, end);
          return true;
        }
      });
    }
  }
  return ranges.pipe(
    Arr.fromIterable,
    Arr.sort(
      Order.mapInput(
        Order.Number,
        ([start]: readonly [number, number]) => start
      )
    )
  );
}

/** Counts module lines while excluding lines occupied only by JSDoc. */
function countNonJsDocLines(sourceFile: SourceFile) {
  const sourceText = sourceFile.text;
  const ranges = jsDocRanges(sourceFile);
  if (Arr.isReadonlyArrayEmpty(ranges)) {
    return Arr.fromIterable(Str.linesIterator(sourceText)).length;
  }
  const documentedLines = MutableHashSet.empty<number>();
  const parts = MutableList.make<string>();
  let cursor = 0;

  for (const [start, end] of ranges) {
    MutableList.append(parts, Str.slice(sourceText, cursor, start));
    MutableList.append(
      parts,
      pipe(
        sourceText,
        Str.slice(start, end),
        Str.replace(LINE_CHAR_PATTERN, " ")
      )
    );
    const firstLine = sourceFile.getLineAndCharacterOfPosition(start).line;
    const lastLine = sourceFile.getLineAndCharacterOfPosition(end - 1).line;
    for (let line = firstLine; line <= lastLine; line += 1) {
      MutableHashSet.add(documentedLines, line);
    }
    cursor = end;
  }
  MutableList.append(parts, Str.slice(sourceText, cursor));

  return Arr.filter(
    Arr.fromIterable(
      Str.linesIterator(Arr.join(MutableList.takeAll(parts), ""))
    ),
    (line, index) =>
      !MutableHashSet.has(documentedLines, index) ||
      Str.isNonEmpty(Str.trim(line))
  ).length;
}

/**
 * Reports a hand-written module that is longer than the limit. A module that
 * long holds more than one capability, so it is split by capability, each part
 * beside its own test. Generated modules and constant-only try-out data modules
 * without runtime imports are not judged, and lines occupied only by JSDoc do
 * not count toward the limit.
 */
export function inspectModuleSize(
  file: string,
  sourceFile: SourceFile
): readonly string[] {
  if (isGenerated(sourceFile) || isQuestionDataModule(file, sourceFile)) {
    return [];
  }
  const lines = countNonJsDocLines(sourceFile);
  return lines > MAXIMUM_LINES
    ? [
        `${file}: split this module by capability: it has ${lines} non-JSDoc lines, and a hand-written module has at most ${MAXIMUM_LINES}.`,
      ]
    : [];
}
