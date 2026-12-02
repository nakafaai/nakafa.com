import type { UnknownRecord } from "@repo/contents/llms/estree";
import {
  decodeEstreeExpression,
  readProgramExpression,
  UnknownRecordSchema,
} from "@repo/contents/llms/estree";
import { preprocessLaTeX } from "@repo/math/latex";
import {
  Array as Arr,
  HashSet,
  Match,
  MutableList,
  Option,
  Predicate,
  Record as Rec,
  Result,
  Schema,
} from "effect";
import type {
  MdxJsxAttribute,
  MdxJsxExpressionAttribute,
} from "mdast-util-mdx-jsx";

const MAX_INLINE_EXPRESSION_LENGTH = 120;
const MAX_HIGHLIGHTS = 8;
const MAX_KEYS = 8;
const MAX_LABEL_ENTRIES = 12;

const OPEN_FRAGMENT_PATTERN = /^<>\s*/u;
const CLOSE_FRAGMENT_PATTERN = /\s*<\/>$/u;
const DOUBLE_QUOTED_INLINE_MATH_PATTERN =
  /<InlineMath\s+math="(?<math>[^"]*)"\s*\/?>(?:<\/InlineMath>)?/gu;
const SINGLE_QUOTED_INLINE_MATH_PATTERN =
  /<InlineMath\s+math='(?<math>[^']*)'\s*\/?>(?:<\/InlineMath>)?/gu;
const JSX_SPACING_EXPRESSION_PATTERN =
  /\{\s*["'`](?<text>[^"'`}]*)["'`]\s*\}/gu;
const TRAILING_LINE_SPACES_PATTERN = /[ \t]+\n/gu;
const LEADING_LINE_SPACES_PATTERN = /\n[ \t]+/gu;
const LINE_BREAK_PATTERN = /\s*\n\s*/gu;
const EXCESS_BLANK_LINES_PATTERN = /\n{3,}/gu;
const REPEATED_SPACES_PATTERN = /[ \t]{2,}/gu;

/** Human-readable prose or axis attributes that keep their full semantic text. */
const SEMANTIC_ATTRIBUTES = HashSet.make(
  "alt",
  "axes",
  "caption",
  "description",
  "equation",
  "formula",
  "label",
  "legend",
  "note",
  "subtitle",
  "summary",
  "title",
  "unit",
  "xAxisLabel",
  "xLabel",
  "yAxisLabel",
  "yLabel",
  "zAxisLabel",
  "zLabel"
);

/** Nested object keys whose text values summarize a structured visual payload. */
const SEMANTIC_FIELD_KEYS = HashSet.make(
  "caption",
  "description",
  "equation",
  "formula",
  "label",
  "name",
  "title"
);

const decodeJsonArray = Schema.decodeUnknownOption(
  Schema.fromJsonString(Schema.Array(Schema.Unknown))
);
const decodeJsonRecord = Schema.decodeUnknownOption(
  Schema.fromJsonString(UnknownRecordSchema)
);
const isUnknownRecord = Schema.is(UnknownRecordSchema);

type MdxAttribute = MdxJsxAttribute | MdxJsxExpressionAttribute;

/** Removes one layer of template literal quoting from authored prop values. */
export function cleanTemplateValue(value: string): string {
  const trimmed = value.trim();

  if (trimmed.startsWith("`") && trimmed.endsWith("`")) {
    return trimmed.slice(1, -1);
  }

  return trimmed;
}

/** Normalizes authored prose or JSX text into clean Markdown with LaTeX. */
function formatSemanticText(value: string): string {
  const normalized = preprocessLaTeX(
    cleanTemplateValue(value)
      .replace(OPEN_FRAGMENT_PATTERN, "")
      .replace(CLOSE_FRAGMENT_PATTERN, "")
      .replace(JSX_SPACING_EXPRESSION_PATTERN, "$1")
      .replace(
        DOUBLE_QUOTED_INLINE_MATH_PATTERN,
        (_, math: string) => `$$${math.trim()}$$`
      )
      .replace(
        SINGLE_QUOTED_INLINE_MATH_PATTERN,
        (_, math: string) => `$$${math.trim()}$$`
      )
  );

  if (normalized.includes("```")) {
    return normalized
      .replace(TRAILING_LINE_SPACES_PATTERN, "\n")
      .replace(LEADING_LINE_SPACES_PATTERN, "\n")
      .replace(EXCESS_BLANK_LINES_PATTERN, "\n\n")
      .replace(REPEATED_SPACES_PATTERN, " ")
      .trim();
  }

  return normalized
    .replace(LINE_BREAK_PATTERN, " ")
    .replace(REPEATED_SPACES_PATTERN, " ")
    .trim();
}

/**
 * Formats one MDX component attribute for agent-readable Markdown twins.
 *
 * Preserves semantic prose attributes without truncation noise and summarizes
 * structured object or array payloads cleanly instead of dumping raw JSON.
 */
export function formatComponentAttribute(attribute: MdxAttribute): string {
  if (attribute.type === "mdxJsxExpressionAttribute") {
    return summarizeOpaqueExpression(attribute.value);
  }

  const { name, value } = attribute;

  if (value === null || value === undefined) {
    return "true";
  }

  if (typeof value === "string") {
    return formatStringAttribute(name, value);
  }

  const raw = value.value.trim();
  if (!raw) {
    return "";
  }

  return Option.match(readProgramExpression(value.data?.estree), {
    onNone: () => formatRawExpression(name, raw),
    onSome: (expression) => formatEstreeExpression(expression, raw),
  });
}

/** Formats a string-literal attribute, summarizing large structured JSON strings. */
function formatStringAttribute(name: string, value: string): string {
  const trimmed = value.trim();
  if (!trimmed) {
    return "";
  }

  if (
    !HashSet.has(SEMANTIC_ATTRIBUTES, name) &&
    looksStructured(trimmed) &&
    trimmed.length > MAX_INLINE_EXPRESSION_LENGTH
  ) {
    return summarizeRawStructured(trimmed);
  }

  return formatSemanticText(value);
}

/** Formats an expression attribute when no ESTree AST is attached. */
function formatRawExpression(name: string, raw: string): string {
  if (HashSet.has(SEMANTIC_ATTRIBUTES, name)) {
    return formatSemanticText(raw);
  }

  if (looksStructured(raw)) {
    return summarizeRawStructured(raw);
  }

  return summarizeOpaqueExpression(raw);
}

/** Formats one parsed ESTree expression into concise semantic Markdown text. */
function formatEstreeExpression(node: unknown, raw: string): string {
  return Match.value(decodeEstreeExpression(node)).pipe(
    Match.tagsExhaustive({
      array: ({ items }) => summarizeArray(items),
      function: () => {
        const compact = collapseSpaces(raw);
        return compact.length <= MAX_INLINE_EXPRESSION_LENGTH
          ? compact
          : "function expression";
      },
      literal: ({ value }) =>
        typeof value === "string" ? formatSemanticText(value) : String(value),
      object: ({ entries }) => summarizeObject(entries),
      opaque: () => summarizeOpaqueExpression(raw),
      text: ({ value }) => formatSemanticText(value),
    })
  );
}

/** Summarizes an array payload by semantic highlights, item fields, or item count. */
function summarizeArray(items: readonly unknown[]): string {
  const total = items.length;
  if (total === 0) {
    return "0 items";
  }

  const unit = total === 1 ? "item" : "items";
  const scalars = Arr.filterMap(items, readScalarText);

  if (scalars.length === total) {
    if (total <= MAX_HIGHLIGHTS || Arr.every(items, Predicate.isString)) {
      return `${total} ${unit} (${formatBoundedList(scalars, MAX_HIGHLIGHTS, ", ")})`;
    }

    return `${total} ${unit}`;
  }

  const highlights = Arr.dedupe(collectSemanticHighlights(items));
  if (highlights.length > 0) {
    return `${total} ${unit} (${formatBoundedList(highlights, MAX_HIGHLIGHTS, ", ")})`;
  }

  const keys = Arr.dedupe(
    Arr.flatMap(items, (item) => (isUnknownRecord(item) ? Rec.keys(item) : []))
  );
  if (keys.length > 0) {
    return `${total} ${unit} (fields: ${formatBoundedList(keys, MAX_KEYS, ", ")})`;
  }

  return `${total} ${unit}`;
}

/** Summarizes an object payload as a clean label map or key/detail summary. */
function summarizeObject(record: UnknownRecord): string {
  const keys = Rec.keys(record);
  if (keys.length === 0) {
    return "empty object";
  }

  const flatEntries = collectFlatScalarEntries(record, "");
  if (Option.isSome(flatEntries) && flatEntries.value.length > 0) {
    return formatBoundedList(flatEntries.value, MAX_LABEL_ENTRIES, "; ");
  }

  const keySummary = formatBoundedList(keys, MAX_KEYS, ", ");
  const highlights = Arr.dedupe(collectSemanticHighlights(record));

  if (highlights.length > 0) {
    return `object (keys: ${keySummary}; details: ${formatBoundedList(highlights, MAX_HIGHLIGHTS, ", ")})`;
  }

  return `object (keys: ${keySummary})`;
}

/** Summarizes a JSON-encoded or raw bracketed string without truncation dumps. */
function summarizeRawStructured(raw: string): string {
  const array = decodeJsonArray(raw);
  if (Option.isSome(array)) {
    return summarizeArray(array.value);
  }

  const record = decodeJsonRecord(raw);
  if (Option.isSome(record)) {
    return summarizeObject(record.value);
  }

  return "structured value";
}

/** Flattens a pure scalar/text object (such as component `labels`) into `key: value` entries. */
function collectFlatScalarEntries(
  record: UnknownRecord,
  prefix: string
): Option.Option<readonly string[]> {
  const collected = MutableList.make<string>();

  for (const [key, value] of Rec.toEntries(record)) {
    const label = prefix ? `${prefix}.${key}` : key;

    if (isUnknownRecord(value)) {
      const nested = collectFlatScalarEntries(value, label);
      if (Option.isNone(nested)) {
        return Option.none();
      }
      MutableList.appendAll(collected, nested.value);
      continue;
    }

    const scalar = readScalarText(value);
    if (Result.isFailure(scalar)) {
      return Option.none();
    }

    if (scalar.success) {
      MutableList.append(collected, `${label}: ${scalar.success}`);
    }
  }

  return Option.some(MutableList.toArray(collected));
}

/** Recursively extracts non-empty text values from semantic keys inside structured payloads. */
function collectSemanticHighlights(value: unknown): readonly string[] {
  if (Arr.isArray(value)) {
    return Arr.flatMap(value, collectSemanticHighlights);
  }

  if (!isUnknownRecord(value)) {
    return [];
  }

  return Arr.flatMap(Rec.toEntries(value), ([key, entry]) => {
    if (HashSet.has(SEMANTIC_FIELD_KEYS, key) && typeof entry === "string") {
      const text = formatSemanticText(entry);
      return text ? [text] : [];
    }

    return collectSemanticHighlights(entry);
  });
}

/** Extracts a non-null scalar value as concise text, failing on arrays/objects/null. */
function readScalarText(value: unknown): Result.Result<string, void> {
  if (typeof value === "string") {
    return Result.succeed(formatSemanticText(value));
  }

  if (typeof value === "number" || typeof value === "boolean") {
    return Result.succeed(String(value));
  }

  return Result.failVoid;
}

/** Keeps concise non-structured expressions inline and collapses bulky ones cleanly. */
function summarizeOpaqueExpression(raw: string): string {
  const compact = collapseSpaces(raw);
  if (!compact) {
    return "";
  }

  if (
    compact.length <= MAX_INLINE_EXPRESSION_LENGTH &&
    !looksStructured(compact)
  ) {
    return compact;
  }

  return looksStructured(compact) ? "structured value" : "expression";
}

/** Formats up to `limit` items with a trailing count when additional items exist. */
function formatBoundedList(
  items: readonly string[],
  limit: number,
  separator: string
): string {
  if (items.length <= limit) {
    return Arr.join(items, separator);
  }

  const visible = Arr.join(Arr.take(items, limit), separator);
  return `${visible}${separator}+${items.length - limit} more`;
}

/** Checks whether text looks like a raw JS/JSON object or array literal. */
function looksStructured(value: string): boolean {
  return (
    (value.startsWith("{") && value.endsWith("}")) ||
    (value.startsWith("[") && value.endsWith("]"))
  );
}

/** Collapses line breaks and repeated spaces into single spaces. */
function collapseSpaces(value: string): string {
  return value
    .replace(LINE_BREAK_PATTERN, " ")
    .replace(REPEATED_SPACES_PATTERN, " ")
    .trim();
}
