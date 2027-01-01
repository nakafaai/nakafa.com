import { NodeServices } from "@effect/platform-node";
import { assert, describe, it } from "@effect/vitest";
import { Array as Arr, Effect, FileSystem, Layer, Path, Record } from "effect";
import { readAuthoredTree } from "#scripts/check/files";
import { inspectWebglReach } from "#scripts/check/webgl";

/** The repository root, two folders above this test. */
const REPOSITORY = `${import.meta.dirname}/../..`;
const ROOT = "/repository";
const FOLDER = "apps/www/src/lib/content/renderer/client/base/visual";
const RULE =
  "load the module that needs three.js through import(), as the visual's scene loads, so a lesson that shows the still downloads no WebGL engine";
const ENTRY = `${FOLDER}/math.tsx`;
const DEFERRED = `${FOLDER}/deferred.tsx`;
const PALETTE = `${FOLDER}/palette.ts`;
const STILL = `${FOLDER}/still.ts`;
const MARK = `${FOLDER}/mark.ts`;
const QUALITY = "packages/design-system/lib/geometry/quality.ts";

/** The modules of a repository whose visual still reaches three.js, by repository path. */
const MODULES = {
  [ENTRY]: `import { scene } from "./deferred";
import { palette } from "./palette";
import type { SceneProps } from "./render";
import { Array } from "effect";
export const visual = [scene, palette, Array];
`,
  [DEFERRED]: `import { still } from "@/lib/content/renderer/client/base/visual/still";
export const scene = () => import("@/lib/content/renderer/client/base/visual/render");
export const named = (name: string) => import(name);
export const drawn = still;
`,
  [PALETTE]: `import { scene } from "./deferred";
import { still } from "./still";
export const palette = [scene, still];
`,
  [STILL]: `import { createArcPoints } from "@repo/design-system/lib/geometry/quality";
export type { Vector3 } from "three";
export { mark } from "./mark";
export const still = createArcPoints;
`,
  [MARK]: `import { Vector3 } from "three";
import { Vector2 } from "three";
import { Canvas } from "@react-three/fiber";
export const mark = [Vector3, Vector2, Canvas];
`,
  [QUALITY]: `import { Vector3 } from "three/webgpu";
export const createArcPoints = () => [new Vector3()];
`,
  [`${FOLDER}/render.tsx`]: `import { Canvas } from "@react-three/fiber";
import { shape } from "./shapes";
export const MathScene = [Canvas, shape];
`,
  [`${FOLDER}/shapes.tsx`]: `import { Mesh } from "three";
export const shape = Mesh;
`,
  [`${FOLDER}/still.test.ts`]: `import { Vector3 } from "three";
export const vector = Vector3;
`,
};

/** A file system that answers the modules above under the repository root. */
const fixture = (modules: Record<string, string>) =>
  Layer.mergeAll(
    FileSystem.layerNoop({
      readFileString: (file) =>
        Effect.succeed(modules[file.slice(ROOT.length + 1)] ?? ""),
    }),
    Path.layer
  );

describe("the WebGL engine stays out of a lesson's visual still", () => {
  it.effect(
    "reports each three.js import that the folder's entry reaches by static imports, with its shortest chain, and none past an import()",
    () =>
      Effect.gen(function* () {
        const findings = yield* inspectWebglReach(
          ROOT,
          Arr.map(Record.keys(MODULES), (file) => `${ROOT}/${file}`)
        );
        const chain = `${ENTRY} -> ${DEFERRED} -> ${STILL}`;
        assert.deepStrictEqual(findings, [
          `${chain} -> ${QUALITY} imports "three/webgpu": ${RULE}.`,
          `${chain} -> ${MARK} imports "three": ${RULE}.`,
          `${chain} -> ${MARK} imports "@react-three/fiber": ${RULE}.`,
        ]);
      }).pipe(Effect.provide(fixture(MODULES)))
  );

  it.effect("finds nothing in a repository without the visual folder", () =>
    Effect.gen(function* () {
      assert.deepStrictEqual(
        yield* inspectWebglReach(ROOT, [`${ROOT}/${QUALITY}`]),
        []
      );
    }).pipe(Effect.provide(fixture({ [QUALITY]: MODULES[QUALITY] })))
  );

  it.effect(
    "holds Nakafa's visual still to modules that load no three.js",
    () =>
      Effect.gen(function* () {
        const { workspaces } = yield* readAuthoredTree(REPOSITORY);
        assert.deepStrictEqual(
          yield* inspectWebglReach(REPOSITORY, workspaces),
          []
        );
      }).pipe(Effect.provide(NodeServices.layer)),
    120_000
  );
});
