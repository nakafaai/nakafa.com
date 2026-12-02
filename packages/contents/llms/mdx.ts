import { formatCodeBlockData } from "@repo/contents/llms/code";
import { readStaticNumber } from "@repo/contents/llms/estree";
import { absoluteSiteLinks } from "@repo/contents/llms/links";
import {
  cleanTemplateValue,
  formatComponentAttribute,
} from "@repo/contents/llms/visual";
import {
  getCos,
  getRadians,
  getSin,
  getTan,
  ISOSCELES_RIGHT_TRIANGLE_ANGLE,
} from "@repo/math/angles";
import { preprocessLaTeX } from "@repo/math/latex";
import { Array as Arr, Effect, Option, Predicate, Schema } from "effect";
import type { Parent, Root, RootContent } from "mdast";
import type {
  MdxJsxAttribute,
  MdxJsxAttributeValueExpression,
  MdxJsxExpressionAttribute,
  MdxJsxFlowElement,
  MdxJsxTextElement,
} from "mdast-util-mdx-jsx";
import remarkMdx from "remark-mdx";
import remarkParse from "remark-parse";
import type { Processor } from "unified";
import { unified } from "unified";

const PROCESSOR = configureMdxProcessor(unified().use(remarkParse));
const EXCESS_BLANK_LINES_PATTERN = /\n{3,}/gu;
const MdxPositionSchema = Schema.Struct({
  start: Schema.Struct({
    offset: Schema.Finite,
  }),
  end: Schema.Struct({
    offset: Schema.Finite,
  }),
});

/** Expected failure while parsing authored MDX for agent markdown projection. */
export class MdxAgentProjectionError extends Schema.TaggedError<
  MdxAgentProjectionError,
  { readonly brand: unique symbol }
>()("MdxAgentProjectionError", {
  message: Schema.String,
}) {}

/** Projects authored MDX into clean semantic markdown that preserves math and visual intent. */
export const projectMdxForAgentMarkdown = Effect.fn(
  "contents.llms.mdx.project"
)(function* (body: string) {
  const parsed = yield* parseMdxTree(body);
  const source = absoluteSiteLinks(body, parsed);
  // The renderer reads each node from the source by position, so a source
  // that gained absolute links is parsed again.
  const tree = source === body ? parsed : yield* parseMdxTree(source);
  return yield* Effect.try({
    try: () =>
      cleanAgentMarkdown(Arr.join(renderChildren(tree, source), "\n\n")),
    catch: makeMdxAgentProjectionError,
  });
});

/** Parses authored MDX into the root tree shape consumed by the projection renderer. */
function parseMdxTree(body: string) {
  return Effect.try({
    try: () => PROCESSOR.parse(body),
    catch: makeMdxAgentProjectionError,
  });
}

/** Converts parser and renderer defects into the typed projection failure channel. */
function makeMdxAgentProjectionError(cause: unknown) {
  return new MdxAgentProjectionError({
    message: String(cause),
  });
}

/** Renders one MDX AST node into agent-readable markdown. */
function renderNode(node: RootContent, source: string): string {
  if (node.type === "mdxjsEsm") {
    return "";
  }

  if (isMdxElementNode(node)) {
    return renderMdxElement(node, source);
  }

  return preprocessLaTeX(readSourceSlice(node, source));
}

/** Renders a parent node by preserving only visible child markdown rows. */
function renderChildren(node: Parent, source: string): string[] {
  return Arr.flatMap(node.children, (child) => {
    const renderedChild = renderNode(child, source).trim();

    return renderedChild ? [renderedChild] : [];
  });
}

/** Renders framework MDX elements into a compact markdown representation. */
function renderMdxElement(
  node: MdxJsxFlowElement | MdxJsxTextElement,
  source: string
): string {
  const { name } = node;

  if (!name) {
    return Arr.join(renderChildren(node, source), "\n\n");
  }

  const { attributes } = node;

  if (name === "InlineMath") {
    return `$$${readAttribute(attributes, "math")}$$`;
  }

  if (name === "BlockMath") {
    return toMathFence(readAttribute(attributes, "math"));
  }

  if (name === "CodeBlock") {
    return formatCodeBlockData(readAttribute(attributes, "data"));
  }

  if (name === "Mermaid") {
    return renderMermaid(attributes, node, source);
  }

  if (name === "Triangle") {
    return renderTriangle(attributes, node, source);
  }

  return renderGenericComponent(name, attributes, node, source);
}

/** Preserves the computed initial values shown by the interactive triangle. */
function renderTriangle(
  attributes: MdxAttribute[],
  node: MdxJsxFlowElement | MdxJsxTextElement,
  source: string
) {
  const rows = renderGenericComponentRows(
    "Triangle",
    attributes,
    node,
    source,
    []
  );
  const initialAngle = readTriangleAngle(attributes);
  if (Option.isNone(initialAngle)) {
    return Arr.join(
      Arr.append(
        rows,
        "Initial trigonometric values require a static numeric angle."
      ),
      "\n"
    );
  }

  const angle = initialAngle.value;
  const tangent = getTan(angle);
  return Arr.join(
    Arr.appendAll(rows, [
      "Initial interactive values (rounded to two decimal places):",
      `Sin (${angle}°) = ${getSin(angle).toFixed(2)} Cos (${angle}°) = ${getCos(angle).toFixed(2)} Tan (${angle}°) = ${Number.isFinite(tangent) ? tangent.toFixed(2) : "undefined"}`,
      `Angle: ${angle}° = ${getRadians(angle).toFixed(2)} radians.`,
    ]),
    "\n"
  );
}

/** Reads literal angle syntax without evaluating authored JavaScript. */
function readTriangleAngle(attributes: MdxAttribute[]) {
  if (Arr.some(attributes, isExpressionAttribute)) {
    return Option.none();
  }
  const attribute = Arr.last(
    Arr.filter(
      attributes,
      (candidate) => readAttributeName(candidate) === "angle"
    )
  );
  if (Option.isNone(attribute)) {
    return Option.some(ISOSCELES_RIGHT_TRIANGLE_ANGLE);
  }
  const { value } = attribute.value;
  if (!isExpressionValue(value)) {
    return Option.none();
  }

  return readStaticNumber(value.data?.estree);
}

/** Narrows one MDX attribute value to its parsed expression form. */
function isExpressionValue(
  value: MdxJsxAttribute["value"]
): value is MdxJsxAttributeValueExpression {
  return (
    Predicate.hasProperty(value, "type") &&
    value.type === "mdxJsxAttributeValueExpression"
  );
}

/** Renders Mermaid with chart fences while preserving component props when present. */
function renderMermaid(
  attributes: MdxAttribute[],
  node: MdxJsxFlowElement | MdxJsxTextElement,
  source: string
) {
  const chart = cleanTemplateValue(readAttribute(attributes, "chart"));

  if (!chart) {
    return renderGenericComponent("Mermaid", attributes, node, source);
  }

  const rows = renderGenericComponentRows("Mermaid", attributes, node, source, [
    "chart",
  ]);

  return Arr.join(Arr.appendAll(rows, ["```mermaid", chart, "```"]), "\n");
}

/** Renders an unknown MDX component as a named component block. */
function renderGenericComponent(
  name: string,
  attributes: MdxAttribute[],
  node: MdxJsxFlowElement | MdxJsxTextElement,
  source: string
) {
  return Arr.join(
    renderGenericComponentRows(name, attributes, node, source, []),
    "\n"
  );
}

/** Builds the rows that describe an MDX component's props and children. */
function renderGenericComponentRows(
  name: string,
  attributes: MdxAttribute[],
  node: MdxJsxFlowElement | MdxJsxTextElement,
  source: string,
  omittedAttributes: string[]
) {
  const props = Arr.flatMap(attributes, (attribute) => {
    const renderedAttribute = renderAttribute(attribute, omittedAttributes);

    return renderedAttribute ? [renderedAttribute] : [];
  });
  const children = Arr.join(renderChildren(node, source), "\n\n").trim();
  const propRows = props.length > 0 ? ["Props:", ...props] : [];
  const childRows = children ? ["Children:", children] : [];

  return [`Component: ${name}`, ...propRows, ...childRows];
}

/** Formats one MDX attribute row unless the caller intentionally omits it. */
function renderAttribute(attribute: MdxAttribute, omittedAttributes: string[]) {
  const name = readAttributeName(attribute);

  if (Arr.contains(omittedAttributes, name)) {
    return "";
  }

  const formatted = formatComponentAttribute(attribute);

  if (!formatted) {
    return "";
  }

  return `- ${name}: ${formatted}`;
}

/** Reads a named MDX attribute as raw source text for special components. */
function readAttribute(attributes: MdxAttribute[], name: string) {
  for (const attribute of attributes) {
    if (
      !isExpressionAttribute(attribute) &&
      attribute.name === name &&
      attribute.value !== null &&
      attribute.value !== undefined
    ) {
      return typeof attribute.value === "string"
        ? attribute.value
        : attribute.value.value;
    }
  }

  return "";
}

/** Returns the source-level attribute name, including spread expressions. */
function readAttributeName(attribute: MdxAttribute) {
  if (isExpressionAttribute(attribute)) {
    return "spread";
  }

  return attribute.name;
}

/** Reads the original source slice for a positioned Markdown node. */
function readSourceSlice(node: RootContent, source: string) {
  const position = Schema.decodeUnknownSync(MdxPositionSchema)(node.position);
  const start = Math.max(0, position.start.offset);
  const end = Math.max(start, position.end.offset);

  return source.slice(start, end).trim();
}

/** Converts authored math text into the fenced math format used by AFDocs. */
function toMathFence(math: string) {
  if (!math.trim()) {
    return "";
  }

  return `\`\`\`math\n${math.trim()}\n\`\`\``;
}

/** Normalizes blank lines and LaTeX before returning final agent markdown. */
function cleanAgentMarkdown(markdown: string) {
  return preprocessLaTeX(markdown)
    .replace(EXCESS_BLANK_LINES_PATTERN, "\n\n")
    .trim();
}

type MdxAttribute = MdxJsxAttribute | MdxJsxExpressionAttribute;

/** Configures MDX JSX parsing on the root Markdown processor. */
function configureMdxProcessor(processor: Processor<Root>) {
  processor.use(remarkMdx);
  return processor;
}

/** Narrows Markdown content to MDX JSX element nodes that carry attributes. */
function isMdxElementNode(
  node: RootContent
): node is MdxJsxFlowElement | MdxJsxTextElement {
  return (
    (node.type === "mdxJsxFlowElement" || node.type === "mdxJsxTextElement") &&
    Arr.isArray(node.children) &&
    Arr.isArray(node.attributes)
  );
}

/** Narrows an MDX attribute to expression/spread syntax. */
function isExpressionAttribute(
  attribute: MdxAttribute
): attribute is MdxJsxExpressionAttribute {
  return attribute.type === "mdxJsxExpressionAttribute";
}
