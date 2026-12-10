import { assert, describe, it } from "@effect/vitest";
import { Array as Arr, Effect } from "effect";
import { inspectHeroSource } from "#scripts/check/hero";
import { parseSources } from "#scripts/check/source";

const HERO_FILE = "apps/www/src/components/marketing/shared/hero.tsx";
const PAGE_FILE = "apps/www/src/components/marketing/page/showcase.tsx";
const RULE =
  "Nakafa forbids 2-column split marketing heroes (brand.md): keep every marketing hero centered (max-w-3xl) with one headline, one calm lead, actions, and Nina below";

/** Inspects one module with the centered marketing hero policy alone. */
function inspect(sourceText: string, file = PAGE_FILE) {
  return Effect.scoped(
    Effect.map(parseSources([{ file, sourceText }]), ({ modules }) =>
      Arr.flatMap(modules, (parsed) =>
        inspectHeroSource(parsed.file, parsed.sourceFile)
      )
    )
  );
}

describe("Marketing hero source policy", () => {
  it.effect('rejects layout="split" on any Hero component', () =>
    Effect.gen(function* () {
      assert.deepStrictEqual(
        yield* inspect(
          `export function Page() {
  return <MarketingHero layout="split"><HeroTitle>Hello</HeroTitle></MarketingHero>;
}`
        ),
        [`${PAGE_FILE}:2: renders <MarketingHero layout="split">. ${RULE}.`]
      );
    })
  );

  it.effect(
    "rejects split variant keys and multi-column grids in marketing hero modules",
    () =>
      Effect.gen(function* () {
        assert.deepStrictEqual(
          yield* inspect(
            `const variants = cva("", {
  variants: {
    layout: {
      split: "lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]",
    },
  },
});
export function Hero() {
  return <div className="grid lg:grid-cols-2">Hello</div>;
}`,
            HERO_FILE
          ),
          [
            `${HERO_FILE}:4: declares a split hero variant. ${RULE}.`,
            `${HERO_FILE}:9: uses a multi-column split grid inside a marketing hero. ${RULE}.`,
          ]
        );
      })
  );

  it.effect("allows centered marketing heroes and non-hero split grids", () =>
    Effect.gen(function* () {
      assert.deepStrictEqual(
        yield* inspect(
          `export function Hero() {
  return (
    <section className="relative isolate flex min-h-(--marketing-screen) items-center">
      <div className="mx-auto grid w-full max-w-3xl justify-items-center gap-6 text-center">
        <h1>Learn calmly</h1>
      </div>
    </section>
  );
}`,
          HERO_FILE
        ),
        []
      );
      assert.deepStrictEqual(
        yield* inspect(
          `export function Cards() {
  return (
    <div className="grid md:grid-cols-2">
      <PaneFacts layout="grid" />
    </div>
  );
}`,
          PAGE_FILE
        ),
        []
      );
    })
  );

  it.effect("ignores non-JSX TypeScript modules", () =>
    Effect.gen(function* () {
      assert.deepStrictEqual(
        yield* inspect(
          `export const hero = { split: "lg:grid-cols-2" };`,
          "apps/www/src/lib/marketing/hero.ts"
        ),
        []
      );
    })
  );
});
