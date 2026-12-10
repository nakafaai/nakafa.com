import { Array as Arr, Option } from "effect";
import type { Node, SourceFile } from "tsrs/ast";
import {
  isIdentifier,
  isPropertyAssignment,
  isStringLiteralLikeNode,
} from "tsrs/ast";
import { nodesBelow } from "#scripts/check/drilling";
import {
  attributeValue,
  classText,
  judgesMarkup,
  opening,
} from "#scripts/check/jsx";
import { place } from "#scripts/check/places";

/** Matches any JSX component whose name identifies a marketing hero. */
const HERO_TAG_PATTERN = /Hero$/u;
/** Matches marketing hero implementation modules whose layout must stay centered. */
const MARKETING_HERO_FILE_PATTERN = /\/marketing\/.*\/hero\.tsx$/u;
/** Matches multi-column grid utilities that split a marketing hero side by side. */
const SPLIT_GRID_CLASS_PATTERN =
  /(?:^|[\s:])(?:(?:sm|md|lg|xl|2xl):)?grid-cols-(?:2|\[[^\]]+_[^\]]+\])(?=$|\s)/u;

const SPLIT_HERO_RULE =
  "Nakafa forbids 2-column split marketing heroes (brand.md): keep every marketing hero centered (max-w-3xl) with one headline, one calm lead, actions, and Nina below";

/** Whether an attribute value writes the forbidden `"split"` layout literal. */
function writesSplitLiteral(value: Node) {
  return Arr.some(
    Arr.prepend(nodesBelow(value), value),
    (node) => isStringLiteralLikeNode(node) && node.text === "split"
  );
}

/** Reports forbidden split hero usage or multi-column hero definitions on one node. */
function nodeFindings(
  file: string,
  sourceFile: SourceFile,
  isMarketingHeroFile: boolean,
  node: Node
) {
  if (
    isMarketingHeroFile &&
    isPropertyAssignment(node) &&
    isIdentifier(node.name) &&
    node.name.text === "split"
  ) {
    return [
      `${place(file, sourceFile, node)}: declares a split hero variant. ${SPLIT_HERO_RULE}.`,
    ];
  }

  return Option.match(opening(node), {
    onNone: () => [],
    onSome: ({ attributes, tag }) => {
      const splitProp =
        tag !== undefined &&
        HERO_TAG_PATTERN.test(tag) &&
        Option.exists(attributeValue(attributes, "layout"), writesSplitLiteral)
          ? [
              `${place(file, sourceFile, node)}: renders <${tag} layout="split">. ${SPLIT_HERO_RULE}.`,
            ]
          : [];
      const splitGrid =
        isMarketingHeroFile &&
        Option.exists(classText(attributes), (classes) =>
          SPLIT_GRID_CLASS_PATTERN.test(classes)
        )
          ? [
              `${place(file, sourceFile, node)}: uses a multi-column split grid inside a marketing hero. ${SPLIT_HERO_RULE}.`,
            ]
          : [];
      return Arr.appendAll(splitProp, splitGrid);
    },
  });
}

/**
 * Reports 2-column split marketing heroes (`layout="split"`, split variants, or
 * multi-column split grids in marketing hero modules). Every Nakafa marketing
 * hero stays centered with one headline, one calm lead, actions, and Nina below.
 */
export function inspectHeroSource(file: string, sourceFile: SourceFile) {
  if (!judgesMarkup(file)) {
    return [];
  }
  const isMarketingHeroFile = MARKETING_HERO_FILE_PATTERN.test(file);
  return Arr.flatMap(nodesBelow(sourceFile), (node) =>
    nodeFindings(file, sourceFile, isMarketingHeroFile, node)
  );
}
