import { assert, describe, it } from "@effect/vitest";
import { Array as Arr, Effect } from "effect";
import {
  inspectSeparatorSource,
  SEPARATOR_RULE,
} from "#scripts/check/separators";
import { parseSources } from "#scripts/check/source";

const COMPONENT = "apps/www/src/components/curriculum/overview.tsx";

/** Inspects one module with the separator source policy alone. */
function inspect(sourceText: string, file = COMPONENT) {
  return parseSources([{ file, sourceText }]).pipe(
    Effect.map(({ modules }) =>
      Arr.flatMap(modules, (parsed) =>
        inspectSeparatorSource(parsed.file, parsed.sourceFile)
      )
    ),
    Effect.scoped
  );
}

describe("Separator source policy", () => {
  it.effect("rejects a glyph that separates the parts of a JSX text", () =>
    Effect.gen(function* () {
      assert.deepStrictEqual(
        yield* inspect(
          `export function Count({ sets, questions }: { sets: number; questions: number }) {
  return <span>{sets} sets · {questions} questions</span>;
}`
        ),
        [`${COMPONENT}:2: ${SEPARATOR_RULE}.`]
      );
    })
  );

  it.effect("rejects a spaced glyph that joins a list", () =>
    Effect.gen(function* () {
      assert.deepStrictEqual(
        yield* inspect(
          `export function Credentials({ items }: { items: readonly string[] }) {
  return <p>{items.join(" | ")}</p>;
}`
        ),
        [`${COMPONENT}:2: ${SEPARATOR_RULE}.`]
      );
    })
  );

  it.effect("keeps a dot inside a unit and a hyphen inside a word", () =>
    Effect.gen(function* () {
      assert.deepStrictEqual(
        yield* inspect(
          `export function Torque() {
  return <span>Torque in N·m, a well-known e-mail</span>;
}`
        ),
        []
      );
    })
  );

  it.effect("leaves modules outside the markup rules alone", () =>
    Effect.gen(function* () {
      assert.deepStrictEqual(
        yield* inspect(
          `export const joint = " · ";`,
          "apps/www/src/lib/llms/quran.ts"
        ),
        []
      );
    })
  );
});
