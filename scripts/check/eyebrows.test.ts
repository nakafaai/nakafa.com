import { assert, describe, it } from "@effect/vitest";
import { Array as Arr, Effect } from "effect";
import { inspectEyebrowSource } from "#scripts/check/eyebrows";
import { parseSources } from "#scripts/check/source";

const COMPONENT = "apps/www/src/components/marketing/shared/hero.tsx";
const RULE =
  "Nakafa forbids eyebrows and eyebrow typography (brand.md): drop the eyebrow and let the heading lead";

/** Inspects one module with the eyebrow source policy alone. */
function inspect(sourceText: string, file = COMPONENT) {
  return parseSources([{ file, sourceText }]).pipe(
    Effect.map(({ modules }) =>
      Arr.flatMap(modules, (parsed) =>
        inspectEyebrowSource(parsed.file, parsed.sourceFile)
      )
    ),
    Effect.scoped
  );
}

describe("Eyebrow source policy", () => {
  it.effect(
    "rejects uppercase wide-tracked eyebrow classes in JSX markup",
    () =>
      Effect.gen(function* () {
        assert.deepStrictEqual(
          yield* inspect(
            `export function Hero() {
  return <p className="text-muted-foreground font-mono text-xs tracking-wider uppercase">Label</p>;
}`
          ),
          [
            `${COMPONENT}:2: combines uppercase with wide tracking (eyebrow styling). ${RULE}.`,
          ]
        );
      })
  );

  it.effect("rejects eyebrow declarations, JSX tags, and JSX props", () =>
    Effect.gen(function* () {
      assert.deepStrictEqual(
        yield* inspect(
          `export function HeroEyebrow() {
  const eyebrowText = "Tag";
  return <HeroEyebrow eyebrow={eyebrowText} />;
}`
        ),
        [
          `${COMPONENT}:1: declares HeroEyebrow, an eyebrow symbol. ${RULE}.`,
          `${COMPONENT}:2: declares eyebrowText, an eyebrow symbol. ${RULE}.`,
          `${COMPONENT}:3: renders <HeroEyebrow>, an eyebrow element. ${RULE}.`,
          `${COMPONENT}:3: passes eyebrow, an eyebrow prop. ${RULE}.`,
        ]
      );
    })
  );

  it.effect(
    "allows uppercase codes without wide tracking and tracked numeric join codes without uppercase",
    () =>
      Effect.gen(function* () {
        assert.deepStrictEqual(
          yield* inspect(
            `export function ExamHeader() {
  return (
    <div>
      <span className="uppercase">SNBT</span>
      <span className="font-mono tracking-widest tabular-nums">482910</span>
      <h1 className="text-3xl tracking-tight">Calm heading</h1>
      <span eyeBrown="#3a2415" />
    </div>
  );
}`
          ),
          []
        );
      })
  );

  it.effect("ignores non-JSX TypeScript modules", () =>
    Effect.gen(function* () {
      assert.deepStrictEqual(
        yield* inspect(
          `export const eyebrow = "uppercase tracking-wider";`,
          "apps/www/src/lib/example.ts"
        ),
        []
      );
    })
  );
});
