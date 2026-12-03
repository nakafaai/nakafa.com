import { Array as Arr, Option } from "effect";
import type { JsxAttributes, Node, SourceFile } from "tsrs/ast";
import {
  isFunctionDeclaration,
  isIdentifier,
  isJsxAttribute,
  isVariableDeclaration,
} from "tsrs/ast";
import { nodesBelow } from "#scripts/check/drilling";
import { classText, judgesMarkup, opening } from "#scripts/check/jsx";
import { place } from "#scripts/check/places";

/** Matches any component, prop, or declaration naming an eyebrow (excluding `eyeBrown`). */
const EYEBROW_NAME_PATTERN = /eyebrow(?!n)/iu;
/** Matches Tailwind's `uppercase` utility, alone or under a responsive/state variant. */
const UPPERCASE_CLASS_PATTERN = /(?:^|[\s:])uppercase(?=$|\s)/u;
/** Matches Tailwind's wide-tracking utilities paired with `uppercase` for eyebrow typography. */
const WIDE_TRACKING_PATTERN =
  /(?:^|[\s:])tracking-(?:wide|wider|widest)(?=$|\s)/u;

const EYEBROW_RULE =
  "Nakafa forbids eyebrows and eyebrow typography (brand.md): drop the eyebrow and let the heading lead";

/** Whether a class list combines uppercase with wide tracking, the eyebrow styling signature. */
function isEyebrowClass(classes: string) {
  return (
    UPPERCASE_CLASS_PATTERN.test(classes) && WIDE_TRACKING_PATTERN.test(classes)
  );
}

/** Reports any eyebrow prop passed on one JSX element. */
function attributeFindings(
  file: string,
  sourceFile: SourceFile,
  attributes: JsxAttributes
) {
  return Arr.flatMap(attributes.properties, (property) =>
    isJsxAttribute(property) &&
    isIdentifier(property.name) &&
    EYEBROW_NAME_PATTERN.test(property.name.text)
      ? [
          `${place(file, sourceFile, property)}: passes ${property.name.text}, an eyebrow prop. ${EYEBROW_RULE}.`,
        ]
      : []
  );
}

/** Reports eyebrow declarations, tags, props, or uppercase wide-tracked typography on one node. */
function nodeFindings(file: string, sourceFile: SourceFile, node: Node) {
  if (
    (isFunctionDeclaration(node) || isVariableDeclaration(node)) &&
    node.name !== undefined &&
    isIdentifier(node.name) &&
    EYEBROW_NAME_PATTERN.test(node.name.text)
  ) {
    return [
      `${place(file, sourceFile, node)}: declares ${node.name.text}, an eyebrow symbol. ${EYEBROW_RULE}.`,
    ];
  }
  return Option.match(opening(node), {
    onNone: () => [],
    onSome: ({ attributes, tag }) =>
      Arr.flatten([
        tag !== undefined && EYEBROW_NAME_PATTERN.test(tag)
          ? [
              `${place(file, sourceFile, node)}: renders <${tag}>, an eyebrow element. ${EYEBROW_RULE}.`,
            ]
          : [],
        attributeFindings(file, sourceFile, attributes),
        Option.exists(classText(attributes), isEyebrowClass)
          ? [
              `${place(file, sourceFile, node)}: combines uppercase with wide tracking (eyebrow styling). ${EYEBROW_RULE}.`,
            ]
          : [],
      ]),
  });
}

/**
 * Reports eyebrow components, eyebrow props, and uppercase wide-tracked eyebrow styling
 * in authored JSX modules. Nakafa's brand book bans eyebrows above headings everywhere.
 */
export function inspectEyebrowSource(file: string, sourceFile: SourceFile) {
  if (!judgesMarkup(file)) {
    return [];
  }
  return Arr.flatMap(nodesBelow(sourceFile), (node) =>
    nodeFindings(file, sourceFile, node)
  );
}
