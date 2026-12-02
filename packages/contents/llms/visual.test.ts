import { describe, expect, it } from "@effect/vitest";
import {
  cleanTemplateValue,
  formatComponentAttribute,
} from "@repo/contents/llms/visual";
import { JsonTextSchema } from "@repo/utilities/json";
import { Array as Arr, Effect, Option, Schema } from "effect";
import remarkMdx from "remark-mdx";
import remarkParse from "remark-parse";
import { unified } from "unified";

const PROCESSOR = unified().use(remarkParse).use(remarkMdx);

/** Parses and formats the first JSX attribute of one synthetic MDX tag. */
function formatParsedAttribute(attributeSource: string): string {
  const tree = PROCESSOR.parse(`<Visual ${attributeSource} />`);
  const element = tree.children[0];
  const attribute =
    element?.type === "mdxJsxFlowElement" && element.attributes[0] !== undefined
      ? Option.some(element.attributes[0])
      : Option.none();
  return Option.match(attribute, {
    onNone: () => "",
    onSome: formatComponentAttribute,
  });
}

describe("visual attribute formatting", () => {
  it("normalizes template quoting and semantic prose with LaTeX math", () => {
    expect(cleanTemplateValue("`graph TD`")).toBe("graph TD");
    expect(cleanTemplateValue("plain")).toBe("plain");
    expect(
      formatComponentAttribute({
        name: "description",
        type: "mdxJsxAttribute",
        value: `<>
          Move $$P(3,2)$$ to{" "}
          <InlineMath math="P'(1,5)" /> and <InlineMath math='x" = 2' />.
        </>`,
      })
    ).toBe("Move $$P(3,2)$$ to $$P'(1,5)$$ and $$x\" = 2$$.");
    expect(
      formatComponentAttribute({
        name: "caption",
        type: "mdxJsxAttribute",
        value: "Before\n  ```math\n  x^2 + y^2 = 1\n  ```\n  After",
      })
    ).toBe("Before\n\n```math\nx^2 + y^2 = 1\n```\n\nAfter");
  });

  it("preserves semantic attributes, scalars, booleans, and concise expressions", () => {
    expect(formatParsedAttribute("enabled")).toBe("true");
    expect(formatParsedAttribute('title=""')).toBe("");
    expect(formatParsedAttribute('title="   "')).toBe("");
    expect(formatParsedAttribute('title="Right triangle"')).toBe(
      "Right triangle"
    );
    expect(formatParsedAttribute('title={"Flow"}')).toBe("Flow");
    expect(formatParsedAttribute("angle={30}")).toBe("30");
    expect(formatParsedAttribute("note={`Line 1`}")).toBe("Line 1");
    expect(
      formatParsedAttribute(
        'caption={<>Shows <InlineMath math="\\frac{1}{6}" /></>}'
      )
    ).toBe("Shows $$\\frac{1}{6}$$");
    expect(formatParsedAttribute("fn={(x) => x * 2}")).toBe("(x) => x * 2");
    expect(
      formatParsedAttribute(
        "fn={(value) => { const scaled = value * 2; const shifted = scaled + 10; const clamped = Math.max(0, shifted); return clamped * 100; }}"
      )
    ).toBe("function expression");
    expect(formatParsedAttribute("{...props}")).toBe("...props");
    expect(
      formatComponentAttribute({
        type: "mdxJsxExpressionAttribute",
        value: "   ",
      })
    ).toBe("");
    expect(
      formatComponentAttribute({
        type: "mdxJsxExpressionAttribute",
        value: `...${"longSpreadName".repeat(12)}`,
      })
    ).toBe("expression");
    expect(
      formatComponentAttribute({
        type: "mdxJsxExpressionAttribute",
        value: "{ a: 1, b: 2 }",
      })
    ).toBe("structured value");
  });

  it("summarizes structured arrays cleanly without truncated raw JSON", () => {
    expect(formatParsedAttribute("data={[]}")).toBe("0 items");
    expect(formatParsedAttribute('states={["a", "b"]}')).toBe("2 items (a, b)");
    expect(
      formatParsedAttribute(
        'states={["s1", "s2", "s3", "s4", "s5", "s6", "s7", "s8", "s9", "s10"]}'
      )
    ).toBe("10 items (s1, s2, s3, s4, s5, s6, s7, s8, +2 more)");
    expect(
      formatParsedAttribute("samples={[1, 2, 3, 4, 5, 6, 7, 8, 9, 10]}")
    ).toBe("10 items");
    expect(
      formatParsedAttribute(
        'data={[{ points: [{ x: 0, y: 0 }], label: "diameter" }]}'
      )
    ).toBe("1 item (diameter)");
    expect(
      formatParsedAttribute(
        "segments={[{ start: 0, end: 2, startInclusive: true }, { start: 2, end: Number.POSITIVE_INFINITY, startInclusive: false }]}"
      )
    ).toBe("2 items (fields: start, end, startInclusive)");
    expect(formatParsedAttribute("matrix={[[1, 0], [0, 1]]}")).toBe("2 items");
  });

  it("summarizes flat label maps and complex nested visual scene objects cleanly", () => {
    expect(formatParsedAttribute("config={{}}")).toBe("empty object");
    expect(
      formatParsedAttribute(
        'labels={{ opposite: "a", adjacent: "b", solutes: { glucose: "Glucose", empty: "" } }}'
      )
    ).toBe("opposite: a; adjacent: b; solutes.glucose: Glucose");

    const manyLabels = Arr.join(
      Arr.map(Arr.range(1, 14), (n) => `k${n}: "Label ${n}"`),
      ", "
    );
    expect(formatParsedAttribute(`labels={{ ${manyLabels} }}`)).toContain(
      "; +2 more"
    );

    expect(
      formatParsedAttribute(
        'scene={{ space: "plane", parameters: [{ name: "p" }], objects: [{ id: "curve", formula: "x^2", label: "" }], readouts: [{ formula: "2*x" }] }}'
      )
    ).toBe(
      "object (keys: space, parameters, objects, readouts; details: p, x^2, 2*x)"
    );

    expect(
      formatParsedAttribute(
        "camera={{ position: [1, 2, 3], nested: { target: [0, 0, 0] }, fov: 45 }}"
      )
    ).toBe("object (keys: position, nested, fov)");

    expect(
      formatParsedAttribute(
        'chartConfig={{ value: { label: "Reabsorbed", colors: { light: ["var(--chart-1)"] } } }}'
      )
    ).toBe("object (keys: value; details: Reabsorbed)");
  });

  it.effect(
    "summarizes large raw JSON strings and non-ESTree synthetic expression attributes",
    () =>
      Effect.gen(function* () {
        const longSeries = Arr.map(Arr.range(1, 20), (index) => ({
          label: `series-${index}`,
          x: index,
          y: index * 2,
        }));
        const encodedArray =
          yield* Schema.encodeUnknownEffect(JsonTextSchema)(longSeries);
        const encodedObject = yield* Schema.encodeUnknownEffect(JsonTextSchema)(
          {
            description: "Large payload",
            padding: "x".repeat(140),
            values: [1, 2, 3],
          }
        );

        expect(
          formatComponentAttribute({
            name: "data",
            type: "mdxJsxAttribute",
            value: encodedArray,
          })
        ).toBe(
          "20 items (series-1, series-2, series-3, series-4, series-5, series-6, series-7, series-8, +12 more)"
        );

        expect(
          formatComponentAttribute({
            name: "config",
            type: "mdxJsxAttribute",
            value: encodedObject,
          })
        ).toBe(
          "object (keys: description, padding, values; details: Large payload)"
        );

        expect(
          formatComponentAttribute({
            name: "data",
            type: "mdxJsxAttribute",
            value: `{${"not json ".repeat(20)}}`,
          })
        ).toBe("structured value");

        expect(
          formatComponentAttribute({
            name: "data",
            type: "mdxJsxAttribute",
            value: { type: "mdxJsxAttributeValueExpression", value: "   " },
          })
        ).toBe("");

        expect(
          formatComponentAttribute({
            name: "description",
            type: "mdxJsxAttribute",
            value: {
              type: "mdxJsxAttributeValueExpression",
              value: '<>Raw <InlineMath math="y" /></>',
            },
          })
        ).toBe("Raw $$y$$");

        expect(
          formatComponentAttribute({
            name: "data",
            type: "mdxJsxAttribute",
            value: {
              type: "mdxJsxAttributeValueExpression",
              value: '[{"name":"alpha"}]',
            },
          })
        ).toBe("1 item (alpha)");

        expect(
          formatComponentAttribute({
            name: "scale",
            type: "mdxJsxAttribute",
            value: {
              type: "mdxJsxAttributeValueExpression",
              value: "logScale",
            },
          })
        ).toBe("logScale");
      })
  );
});
