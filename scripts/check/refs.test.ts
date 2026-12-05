import { assert, describe, it } from "@effect/vitest";
import { Array as Arr, Effect } from "effect";
import { inspectRefsSource } from "#scripts/check/refs";
import { parseSources } from "#scripts/check/source";

const COMPONENT = "apps/www/src/components/sidebar/menu/utility.tsx";
const SHIPPED_MODULE = "apps/www/src/lib/example.ts";
const TEST_MODULE = "apps/www/src/components/example.test.ts";
const SERVER = "packages/backend/confect/tenancy/viewer.impl.ts";
const RULE =
  "import the per-domain refs of each domain the module uses, such as @repo/backend/confect/_generated/refs/nina for refs.public.nina, instead of the whole @repo/backend/confect/_generated/refs tree";

/** Inspects one module with the refs policy alone. */
function inspect(sourceText: string, file = COMPONENT) {
  return parseSources([{ file, sourceText }]).pipe(
    Effect.map(({ modules }) =>
      Arr.flatMap(modules, (parsed) =>
        inspectRefsSource(parsed.file, parsed.sourceFile)
      )
    ),
    Effect.scoped
  );
}

describe("Refs source policy", () => {
  it.effect("accepts the per-domain refs in every import form", () =>
    Effect.gen(function* () {
      assert.deepStrictEqual(
        yield* inspect(`
import nina from "@repo/backend/confect/_generated/refs/nina";
import type chats from "@repo/backend/confect/_generated/refs/chats";
export { default as users } from "@repo/backend/confect/_generated/refs/users";
type Tenancy = import("@repo/backend/confect/_generated/refs/tenancy").default;
const onboarding = await import("@repo/backend/confect/_generated/refs/onboarding");`),
        []
      );
    })
  );

  it.effect("rejects the whole refs tree in every import form", () =>
    Effect.gen(function* () {
      assert.deepStrictEqual(
        yield* inspect(`
import refs from "@repo/backend/confect/_generated/refs";
import type refsType from "@repo/backend/confect/_generated/refs";
export { default } from "@repo/backend/confect/_generated/refs";
type Tree = import("@repo/backend/confect/_generated/refs").default;
const tree = await import("@repo/backend/confect/_generated/refs");`),
        Arr.replicate(`${COMPONENT}: ${RULE}.`, 5)
      );
    })
  );

  it.effect("rejects the whole refs tree in a shipped module", () =>
    Effect.gen(function* () {
      assert.deepStrictEqual(
        yield* inspect(
          `import refs from "@repo/backend/confect/_generated/refs";`,
          SHIPPED_MODULE
        ),
        [`${SHIPPED_MODULE}: ${RULE}.`]
      );
    })
  );

  it.effect("accepts the whole refs tree in a test module", () =>
    Effect.gen(function* () {
      assert.deepStrictEqual(
        yield* inspect(
          `import refs from "@repo/backend/confect/_generated/refs";`,
          TEST_MODULE
        ),
        []
      );
    })
  );

  it.effect("leaves the server's whole-tree imports alone", () =>
    Effect.gen(function* () {
      assert.deepStrictEqual(
        yield* inspect(
          `import refs from "@repo/backend/confect/_generated/refs";`,
          SERVER
        ),
        []
      );
    })
  );
});
