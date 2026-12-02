import { describe, expect, it } from "@effect/vitest";
import {
  decodeEstreeExpression,
  readProgramExpression,
  readStaticNumber,
} from "@repo/contents/llms/estree";
import { Array as Arr, Option, Predicate } from "effect";
import remarkMdx from "remark-mdx";
import remarkParse from "remark-parse";
import { unified } from "unified";

const PROCESSOR = unified().use(remarkParse).use(remarkMdx);

/** Parses one MDX JSX attribute expression and returns its attached ESTree Program. */
function parseEstree(expressionSource: string) {
  const tree = PROCESSOR.parse(`<Probe value={${expressionSource}} />`);
  const element = tree.children[0];
  if (element?.type !== "mdxJsxFlowElement" || !element.attributes[0]) {
    return;
  }
  const attribute = element.attributes[0];
  if (
    attribute.type !== "mdxJsxAttribute" ||
    !Predicate.hasProperty(attribute.value, "type") ||
    attribute.value.type !== "mdxJsxAttributeValueExpression"
  ) {
    return;
  }
  return attribute.value.data?.estree;
}

/** Parses one MDX JSX expression and returns its decoded ESTree representation. */
function decode(expressionSource: string) {
  const expression = Option.getOrUndefined(
    readProgramExpression(parseEstree(expressionSource))
  );
  return decodeEstreeExpression(expression);
}

describe("ESTree expression decoder", () => {
  it("reads finite numeric literals and signed numbers while rejecting non-numeric expressions", () => {
    expect(readStaticNumber(parseEstree("30"))).toEqual(Option.some(30));
    expect(readStaticNumber(parseEstree("-45"))).toEqual(Option.some(-45));
    expect(readStaticNumber(parseEstree("+60"))).toEqual(Option.some(60));
    expect(readStaticNumber(parseEstree('"30"'))).toEqual(Option.none());
    expect(readStaticNumber(parseEstree("1e400"))).toEqual(Option.none());
    expect(readStaticNumber(parseEstree("compute()"))).toEqual(Option.none());
    expect(readProgramExpression(undefined)).toEqual(Option.none());
  });

  it("decodes literals, static templates, functions, and opaque expressions", () => {
    expect(decode('"hello"')).toEqual({ _tag: "literal", value: "hello" });
    expect(decode("42")).toEqual({ _tag: "literal", value: 42 });
    expect(decode("true")).toEqual({ _tag: "literal", value: true });
    expect(decode("null")).toEqual({ _tag: "literal", value: null });
    expect(decode("`static text`")).toEqual({
      _tag: "text",
      value: "static text",
    });
    expect(decode(Arr.join(["`dynamic $", "{x}`"], ""))).toEqual({
      _tag: "opaque",
    });
    expect(decode("(x) => x * 2")).toEqual({ _tag: "function" });
    expect(decode("function(x) { return x; }")).toEqual({ _tag: "function" });
    expect(decode("Number.POSITIVE_INFINITY")).toEqual({ _tag: "opaque" });
  });

  it("extracts JSX fragments, nested elements, math tags, and expression containers", () => {
    expect(
      decode(
        '<>Sector <InlineMath math="60^\\circ" /> and{" "}<strong>{2}</strong>{` units`}{<span>!</span>}{unknownExpr}</>'
      )
    ).toEqual({
      _tag: "text",
      value: "Sector $$60^\\circ$$ and 2 units!",
    });

    expect(
      decode(
        '<><InlineMath math={"x^2"} /><InlineMath /><InlineMath math /><InlineMath math={true} /><InlineMath other="1" /><BlockMath math="a + b" /></>'
      )
    ).toEqual({
      _tag: "text",
      value: "$$x^2$$\n```math\na + b\n```\n",
    });

    // Covers a JSX child that is none of JSXText, JSXExpressionContainer, JSXElement, or JSXFragment.
    expect(
      decodeEstreeExpression({
        children: [{ type: "JSXSpreadChild" }],
        type: "JSXFragment",
      })
    ).toEqual({
      _tag: "text",
      value: "",
    });

    // Covers a JSXOpeningElement attribute that is not a JSXAttribute (e.g. JSXSpreadAttribute).
    expect(
      decodeEstreeExpression({
        children: [],
        openingElement: {
          attributes: [{ type: "JSXSpreadAttribute" }],
          name: { name: "InlineMath", type: "JSXIdentifier" },
        },
        type: "JSXElement",
      })
    ).toEqual({
      _tag: "text",
      value: "",
    });
  });

  it("converts nested arrays and objects into plain data for visual summarization", () => {
    expect(
      decode(
        '[1, -2, +3, `note`, <>Hello <InlineMath math="x" /></>, { "k-1": "a", 2: true, nested: [4], ...spread, dynamic: fn() }]'
      )
    ).toEqual({
      _tag: "array",
      items: [
        1,
        -2,
        3,
        "note",
        "Hello $$x$$",
        { "2": true, dynamic: null, "k-1": "a", nested: [4] },
      ],
    });

    expect(decode("{ title: `Curve`, points: [{ x: 0, y: 1 }] }")).toEqual({
      _tag: "object",
      entries: {
        points: [{ x: 0, y: 1 }],
        title: "Curve",
      },
    });
  });
});
