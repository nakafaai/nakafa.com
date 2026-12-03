// @vitest-environment node

import { describe, expect, it } from "@effect/vitest";
import type {
  ContentTreeChild,
  ContentTreeElement,
  ContentTreeProps,
} from "@nakafa/aksara-contracts/tree";
import { baseComponentNames } from "@repo/design-system/lib/markdown/names";
import { Array as Arr } from "effect";
import { readContentMathFonts } from "@/lib/content/renderer/fonts";

/** Builds one content tree element for font collection tests. */
function node(
  name: string,
  children: readonly ContentTreeChild[] = [],
  props: ContentTreeProps = {}
): ContentTreeElement {
  return { $node: "element", children, name, props };
}

/** Builds a root content tree fragment. */
function root(children: readonly ContentTreeChild[]): ContentTreeElement {
  return node("fragment", children);
}

describe("readContentMathFonts", () => {
  it("returns no fonts for a tree without formulas", () => {
    expect(
      readContentMathFonts(
        root([node("h2", ["Intro"]), node("p", ["Plain prose only."])])
      )
    ).toEqual([]);
  });

  it("collects and deduplicates fonts across inline, block, child-text, and nested prop formulas", () => {
    const tree = root([
      node("p", [
        "Inline ",
        node(baseComponentNames.inlineMath, [], { math: "x + 1" }),
        " repeated ",
        node(baseComponentNames.inlineMath, [], { math: "x + 1" }),
      ]),
      node(baseComponentNames.blockMath, ["\\mathbb{R}"], {}),
      node("MathVisual", [], {
        description: node("fragment", [
          "Bold ",
          node(baseComponentNames.inlineMath, [], { math: "\\mathbf{v}" }),
        ]),
        items: [
          node(baseComponentNames.inlineMath, [], { math: "\\mathit{a}" }),
          "plain",
        ],
        labels: {
          empty: node(baseComponentNames.inlineMath, [], {}),
          tall: node(baseComponentNames.blockMath, [], {
            math: "\\left(\\frac{1}{2}\\right)",
          }),
        },
        count: 2,
      }),
    ]);

    expect(readContentMathFonts(tree)).toEqual([
      "AMS-Regular",
      "Main-Bold",
      "Main-Italic",
      "Main-Regular",
      "Math-Italic",
      "Size3-Regular",
    ]);
  });

  it("stops scanning once every preloadable KaTeX face has been discovered", () => {
    const allFacesTex = Arr.join(
      [
        "\\mathbb{R}",
        "\\mathbf{B}",
        "\\mathit{i}",
        "x",
        "\\big(",
        "\\Big(",
        "\\bigg(",
        "\\Bigg(",
      ],
      " + "
    );
    const tree = root([
      node("Visual", [node(baseComponentNames.inlineMath, [], { math: "y" })], {
        list: [
          node(baseComponentNames.blockMath, [], { math: allFacesTex }),
          node(baseComponentNames.inlineMath, [], { math: "z" }),
        ],
      }),
    ]);

    expect(readContentMathFonts(tree)).toEqual([
      "AMS-Regular",
      "Main-Bold",
      "Main-Italic",
      "Main-Regular",
      "Math-Italic",
      "Size1-Regular",
      "Size2-Regular",
      "Size3-Regular",
      "Size4-Regular",
    ]);
  });
});
