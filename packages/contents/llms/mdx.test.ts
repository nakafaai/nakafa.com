import { describe, expect, it } from "@effect/vitest";
import {
  MdxAgentProjectionError,
  projectMdxForAgentMarkdown,
} from "@repo/contents/llms/mdx";
import { JsonTextSchema } from "@repo/utilities/json";
import { Array as Arr, Effect, Schema } from "effect";

describe("MDX agent markdown projection", () => {
  it.effect(
    "includes a triangle's initial computed values and clean source props",
    () =>
      Effect.gen(function* () {
        const markdown = yield* projectMdxForAgentMarkdown(`
<Triangle angle={30} title="Right triangle" labels={{ opposite: "a", adjacent: "b", hypotenuse: "c" }} />
`);

        expect(markdown).toContain("Component: Triangle");
        expect(markdown).toContain("- angle: 30");
        expect(markdown).toContain(
          "- labels: opposite: a; adjacent: b; hypotenuse: c"
        );
        expect(markdown).toContain("Initial interactive values");
        expect(markdown).toContain(
          "Sin (30°) = 0.50 Cos (30°) = 0.87 Tan (30°) = 0.58"
        );
        expect(markdown).toContain("Angle: 30° = 0.52 radians.");
      })
  );

  it.effect("uses the renderer's isosceles default and undefined tangent", () =>
    Effect.gen(function* () {
      const defaultAngle = yield* projectMdxForAgentMarkdown("<Triangle />");
      expect(defaultAngle).toContain(
        "Sin (45°) = 0.71 Cos (45°) = 0.71 Tan (45°) = 1.00"
      );
      const verticalAngle = yield* projectMdxForAgentMarkdown(
        "<Triangle angle={90} />"
      );
      expect(verticalAngle).toContain("Tan (90°) = undefined");
      expect(verticalAngle).not.toContain("Infinity");
    })
  );

  it.effect("reads signed numeric syntax without running expressions", () =>
    Effect.gen(function* () {
      const signedAngles = yield* projectMdxForAgentMarkdown(
        "<Triangle angle={-30} />\n\n<Triangle angle={+60} />"
      );
      expect(signedAngles).toContain("Sin (-30°) = -0.50");
      expect(signedAngles).toContain("Cos (60°) = 0.50");

      const repeatedAngle = yield* projectMdxForAgentMarkdown(
        "<Triangle angle={30} angle={60} />"
      );
      expect(repeatedAngle).toContain("Sin (60°) = 0.87");
      expect(repeatedAngle).not.toContain("Sin (30°)");

      for (const props of [
        "angle={calculateAngle()}",
        "angle={Number.POSITIVE_INFINITY}",
        "angle={1e400}",
        'angle="30"',
        "angle",
        "angle={30} {...props}",
      ]) {
        const markdown = yield* projectMdxForAgentMarkdown(
          `<Triangle ${props} />`
        );
        expect(markdown).toContain(
          "Initial trigonometric values require a static numeric angle."
        );
        expect(markdown).not.toContain("Sin (");
      }
    })
  );

  it.effect(
    "preserves authored math, diagrams, visual summaries, and agent context without Visible text duplication",
    () =>
      Effect.gen(function* () {
        const markdown =
          yield* projectMdxForAgentMarkdown(`import { ScatterDiagram } from "@repo/design-system/components/contents/mathematics/scatter";
import { Mermaid } from "@repo/design-system/components/ui/mermaid";

## Example

The value is <InlineMath math="\\alpha" />.

<MathContainer>
<BlockMath math="\\text{Area} = \\frac{1}{2} \\times b h" />
</MathContainer>

<AgentContext>
Use the sector data when explaining why <InlineMath math="60^\\circ" /> is one-sixth of a circle.
</AgentContext>

<CodeBlock
  data={[
    {
      language: "python",
      filename: "area.py",
      code: \`area = 0.5 * base * height
print(area)\`
    }
  ]}
/>

<CodeBlock data={[]} />

<CodeBlock data={[{ code: \`plain = true\` }]} />

<ScatterDiagram
  title={<>Sector <InlineMath math="60^\\circ" /></>}
  description={<>Shows <InlineMath math="\\frac{1}{6}" /> of a circle.</>}
  caption={<>Move $$P(3,2)$$ to{" "}<InlineMath math="P'(1,5)" />.</>}
  data={[{ points: [{ x: 0, y: 0, z: 0 }, { x: 1, y: 1, z: 0 }], label: "diameter" }]}
/>

<HistogramChart
  title={<>Solution range</>}
  segments={[
    { start: 0, end: 2, startInclusive: true, endInclusive: true },
    { start: 2, end: Number.POSITIVE_INFINITY, startInclusive: false },
  ]}
/>

<FunctionChart title="Exponential model" p={2} a={3} n={5} />

<HistogramChart
  title="Histogram Distribusi Nilai"
  yAxisLabel="Frekuensi"
  data={[
    { name: "49,5-54,5", value: 5 },
    { name: "54,5-59,5", value: 9 },
  ]}
/>

<GreenhouseEffectLab
  title={<>Greenhouse model</>}
  labels={{
    gasControl: "Greenhouse gas level",
    heatFlow: <>Sunlight enters and heat is trapped.</>,
  }}
/>

<Triangle
  title={<>Triangle ratios</>}
  labels={{ opposite: "depan", adjacent: "samping", hypotenuse: "miring" }}
/>

<Mermaid title="Flow" chart={\`graph TD;
A-->B\`} />
`);

        expect(markdown).toContain("The value is $$\\alpha$$.");
        expect(markdown).not.toContain("Visible text:");
        expect(markdown).toContain(
          "```math\n\\text{Area} = \\frac{1}{2} \\times b h\n```"
        );
        expect(markdown).toContain(
          "Use the sector data when explaining why $$60^\\circ$$"
        );
        expect(markdown).toContain("File: area.py");
        expect(markdown).toContain("```python\narea = 0.5 * base * height");
        expect(markdown).not.toContain("```[]");
        expect(markdown).toContain("```\nplain = true\n```");
        expect(markdown).toContain("Component: ScatterDiagram");
        expect(markdown).toContain("- title: Sector $$60^\\circ$$");
        expect(markdown).toContain(
          "- description: Shows $$\\frac{1}{6}$$ of a circle."
        );
        expect(markdown).toContain(
          "- caption: Move $$P(3,2)$$ to $$P'(1,5)$$."
        );
        expect(markdown).toContain("- data: 1 item (diameter)");
        expect(markdown).not.toContain("points: [{ x: 0");
        expect(markdown).toContain("Component: HistogramChart");
        expect(markdown).toContain(
          "- segments: 2 items (fields: start, end, startInclusive, endInclusive)"
        );
        expect(markdown).toContain("Component: FunctionChart");
        expect(markdown).toContain("- p: 2");
        expect(markdown).toContain("- a: 3");
        expect(markdown).toContain("- yAxisLabel: Frekuensi");
        expect(markdown).toContain("- data: 2 items (49,5-54,5, 54,5-59,5)");
        expect(markdown).toContain(
          "- labels: gasControl: Greenhouse gas level; heatFlow: Sunlight enters and heat is trapped."
        );
        expect(markdown).toContain("Component: Triangle");
        expect(markdown).toContain(
          "- labels: opposite: depan; adjacent: samping; hypotenuse: miring"
        );
        expect(markdown).toContain("- title: Flow");
        expect(markdown).toContain("```mermaid\ngraph TD;");
        expect(markdown).not.toContain("import { ScatterDiagram }");
      })
  );

  it.effect("handles edge MDX syntax without adding fake semantics", () =>
    Effect.gen(function* () {
      const markdown = yield* projectMdxForAgentMarkdown(`
<>

Fragment child with <InlineMath math="x" />.

</>

<InlineMath math="y" />

<BlockMath math="" />

<CodeBlock />

<Mermaid />

<Unknown title="" enabled {...props} />
`);

      expect(markdown).toContain("Fragment child with $$x$$.");
      expect(markdown).toContain("$$y$$");
      expect(markdown).not.toContain("Visible text:");
      expect(markdown).toContain("Component: Mermaid");
      expect(markdown).toContain("Component: Unknown");
      expect(markdown).toContain("- enabled: true");
      expect(markdown).toContain("- spread: ...props");
      expect(markdown).not.toContain("```math\n\n```");
    })
  );

  it.effect(
    "summarizes large visual data payloads cleanly with major size reduction and zero truncated JSON noise",
    () =>
      Effect.gen(function* () {
        const longData = Arr.map(Arr.range(0, 179), (index) => ({
          label: `point-${index}`,
          value: index,
          x: index * 0.5,
          y: index * index,
          z: index * 0.25,
        }));
        const encodedData =
          yield* Schema.encodeUnknownEffect(JsonTextSchema)(longData);
        const source = `
<FutureScienceScene
  title="Orbital transfer"
  description={<>Compares transfer velocity <InlineMath math="v_t" /> against altitude.</>}
  data={${encodedData}}
>
The scene compares entry speed and orbit height.
</FutureScienceScene>
`;

        const markdown = yield* projectMdxForAgentMarkdown(source);

        expect(markdown).toContain("Component: FutureScienceScene");
        expect(markdown).toContain("- title: Orbital transfer");
        expect(markdown).toContain(
          "- description: Compares transfer velocity $$v_t$$ against altitude."
        );
        expect(markdown).toContain(
          "- data: 180 items (point-0, point-1, point-2, point-3, point-4, point-5, point-6, point-7, +172 more)"
        );
        expect(markdown).toContain(
          "The scene compares entry speed and orbit height."
        );
        expect(markdown).not.toContain("[truncated;");
        expect(markdown).not.toContain("Visible text:");
        expect(markdown.length).toBeLessThan(400);
        expect(encodedData.length).toBeGreaterThan(8000);
      })
  );

  it.effect(
    "projects rich 3D and chart visuals into concise semantic summaries",
    () =>
      Effect.gen(function* () {
        const markdown = yield* projectMdxForAgentMarkdown(`
<MathVisual
  title={<>Displacement-Time Graph</>}
  description={<>Tracks <InlineMath math="s = t^3 - 6t^2 + 9t" /> over time.</>}
  scene={{
    space: "plane",
    parameters: [{ name: "p", min: 0, max: 4.5, value: 2, label: "p" }],
    objects: [
      { id: "displacement", kind: "function", formula: "x^3 - 6*x^2 + 9*x" },
      { id: "tangent", kind: "path", points: [{ x: 1, y: 4 }, { x: 3, y: 0 }] },
    ],
    readouts: [
      { key: "velocity", formula: "3*p^2 - 12*p + 9" },
      { key: "acceleration", formula: "6*p - 12" },
    ],
  }}
  labels={{
    p: <>Time <InlineMath math="t" /> in seconds</>,
    velocity: <>Velocity <InlineMath math="v" /> in <InlineMath math="\\text{m s}^{-1}" /></>,
  }}
/>
`);

        expect(markdown).toContain("Component: MathVisual");
        expect(markdown).toContain("- title: Displacement-Time Graph");
        expect(markdown).toContain(
          "- description: Tracks $$s = t^3 - 6t^2 + 9t$$ over time."
        );
        expect(markdown).toContain(
          "- scene: object (keys: space, parameters, objects, readouts; details: p, x^3 - 6*x^2 + 9*x, 3*p^2 - 12*p + 9, 6*p - 12)"
        );
        expect(markdown).toContain(
          "- labels: p: Time $$t$$ in seconds; velocity: Velocity $$v$$ in $$\\text{m s}^{-1}$$"
        );
        expect(markdown).not.toContain("[truncated;");
        expect(markdown).not.toContain("Visible text:");
      })
  );

  it.effect("keeps escaped nested code fences inside CodeBlock data", () =>
    Effect.gen(function* () {
      const markdown = yield* projectMdxForAgentMarkdown(`
<CodeBlock
  data={[{
    language: "markdown",
    filename: "syntax.md",
    code: \`# Heading

\\\`\\\`\\\`python
print("Hello, World!")
\\\`\\\`\\\`

| Column 1 | Column 2 |
|----------|----------|
| Data A   | Data B   |\`
  }]}
/>
`);

      expect(markdown).toContain("File: syntax.md");
      expect(markdown).toContain('print("Hello, World!")');
      expect(markdown).toContain("| Column 1 | Column 2 |");
      expect(markdown).toContain("| Data A   | Data B   |");
    })
  );

  it.effect(
    "projects the cooked backslashes rendered by template literal code",
    () =>
      Effect.gen(function* () {
        const body = Arr.join(
          [
            "<CodeBlock",
            "  data={[{",
            '    language: "python",',
            "    code: `>>> 'He said: \"I\\\\'m Bob.\"'",
            '>>> print("C:\\\\\\\\Users\\\\\\\\Documents")`',
            "  }]}",
            "/>",
          ],
          "\n"
        );
        const markdown = yield* projectMdxForAgentMarkdown(body);

        expect(markdown).toContain(">>> 'He said: \"I\\'m Bob.\"'");
        expect(markdown).toContain('>>> print("C:\\\\Users\\\\Documents")');
      })
  );

  it.effect(
    "reports malformed standalone fragments as typed projection failures",
    () =>
      Effect.gen(function* () {
        const explicitError = new MdxAgentProjectionError({
          message: "projection failed",
        });
        const error = yield* Effect.flip(
          projectMdxForAgentMarkdown(
            "The statement keeps \\(x^2\\) even when {source syntax is incomplete."
          )
        );
        expect(explicitError.message).toBe("projection failed");
        expect(error._tag).toBe("MdxAgentProjectionError");
        expect(error.message).toContain("expression");
      })
  );
});
