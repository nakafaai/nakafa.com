import { NodeServices } from "@effect/platform-node";
import { assert, describe, it } from "@effect/vitest";
import {
  Array as Arr,
  Effect,
  FileSystem,
  Layer,
  Path,
  PlatformError,
  Record as Rec,
  Ref,
  Stdio,
} from "effect";
import { RULES } from "#scripts/check/rules";
import { checkTestPolicy } from "#scripts/check/tests";
import { capture, makeCapture } from "#scripts/test.capture";

const CLEAN_TEST =
  'import { it } from "@effect/vitest";\nit("reads", () => {});\n';
const BASE_CONFIG =
  '{"compilerOptions":{"plugins":[{"name":"@effect/language-service"}]}}\n';
const OWNER_GLOBAL_DATE_CONFIG =
  '{"compilerOptions":{"plugins":[{"name":"@effect/language-service","diagnosticSeverity":{"globalDate":"error"}}]}}\n';
const LONG_MODULE_ERROR =
  "apps/web/long.ts: split this module by capability: it has 501 non-JSDoc lines, and a hand-written module has at most 500.\n";
const PASSED = {
  status: 0,
  stderr: [],
  stdout: ["Test ownership checks passed.\n"],
};

/** A shared compiler configuration with its Effect block, beside the package manifest text given. */
const sharedPackageFiles = (manifest: string) => ({
  "packages/typescript-config/base.json": BASE_CONFIG,
  "packages/typescript-config/package.json": manifest,
});
const REPO_SHARED_CONFIG = sharedPackageFiles(
  '{"name":"@repo/typescript-config"}\n'
);
const NAKAFA_SHARED_CONFIG = sharedPackageFiles(
  '{"name":"@nakafa/typescript-config"}\n'
);

/** The installed compiler plugin of every fixture: it defines no rule, so no fixture owes a decision. */
const PLUGIN_FILES = {
  "node_modules/@effect/tsgo/schema.json":
    '{"definitions":{"effectLanguageServicePluginDiagnosticSeverityDefinition":{"properties":{}}}}\n',
};

/** Creates a scoped temporary repository with the given fixture files beside the compiler plugin. */
const makeRepo = Effect.fn("TestPolicyTest.makeRepo")(function* (
  prefix: string,
  files: Readonly<Record<string, string>>
) {
  const fileSystem = yield* FileSystem.FileSystem;
  const path = yield* Path.Path;
  const root = yield* fileSystem.makeTempDirectoryScoped({ prefix });
  yield* Effect.forEach(
    Rec.toEntries({ ...PLUGIN_FILES, ...files }),
    ([file, content]) =>
      Effect.andThen(
        fileSystem.makeDirectory(path.dirname(path.join(root, file)), {
          recursive: true,
        }),
        fileSystem.writeFileString(path.join(root, file), content)
      ),
    { discard: true }
  );
  return root;
});

/** Runs the test policy against a fixture with captured standard streams. */
const checkFixture = Effect.fn("TestPolicyTest.checkFixture")(function* (
  root: string,
  owner?: string
) {
  const stdout = yield* makeCapture;
  const stderr = yield* makeCapture;
  const status = yield* checkTestPolicy(root, owner).pipe(
    Effect.provide(
      Stdio.layerTest({ stderr: capture(stderr), stdout: capture(stdout) })
    )
  );
  return {
    status,
    stderr: yield* Ref.get(stderr),
    stdout: yield* Ref.get(stdout),
  };
});

/** Delegates to the Node file system except for one unreadable file. */
function unreadableFile(unreadablePath: string) {
  return Layer.effect(
    FileSystem.FileSystem,
    Effect.gen(function* () {
      const fileSystem = yield* FileSystem.FileSystem;
      const service: FileSystem.FileSystem = {
        ...fileSystem,
        readFileString: (path, encoding) =>
          path === unreadablePath
            ? Effect.fail(
                PlatformError.systemError({
                  _tag: "PermissionDenied",
                  method: "readFileString",
                  module: "FileSystem",
                  pathOrDescriptor: path,
                })
              )
            : fileSystem.readFileString(path, encoding),
      };
      return service;
    })
  ).pipe(Layer.provide(NodeServices.layer));
}

describe("test ownership policy", () => {
  it.effect("accepts colocated tests and skips generated output", () =>
    Effect.gen(function* () {
      const root = yield* makeRepo("test-policy-clean-", {
        ...REPO_SHARED_CONFIG,
        "apps/web/style.test.ts":
          'import { it } from "@effect/vitest";\nimport { style } from "./style";\nit("keeps size-[4px]", () => style);\n',
        "apps/web/style.ts": 'export const style = "w-[calc(100%-2rem)]";\n',
        "apps/web/styles.css": "body:hover { color: inherit; }\n",
        "apps/web/view.ts":
          'import { style } from "./style";\nexport default style;\n',
        "apps/web/tsconfig.json":
          '{"extends":"@repo/typescript-config/base.json"}\n',
        "apps/web/value.test.ts": CLEAN_TEST,
        "apps/web/value.ts": "export const value = 1;\n",
        "packages/core/_generated/api.ts":
          "try {\n  run();\n} catch {\n  stop();\n}\n",
        "packages/core/node_modules/dependency/view.test.tsx": CLEAN_TEST,
        "packages/core/types.d.ts":
          'export declare const narrowed: typeof value === "object";\n',
        ".agents/skills/content/scripts/run.ts":
          'import { skilled } from "../../../../scripts/tool";\nrun(skilled);\n',
        "site.config.ts":
          'import { configured } from "./scripts/tool";\nrun(configured);\n',
        "scripts/tool.test.ts":
          'import { it } from "@effect/vitest";\nimport { tool } from "./tool";\nit("reads", () => tool);\n',
        "scripts/tool.ts":
          "export const tool = true;\nexport const skilled = 1;\nexport const configured = 2;\n",
        "scripts/tsconfig.json":
          '{"extends":"../packages/typescript-config/base.json"}\n',
      });

      assert.deepStrictEqual(yield* checkFixture(root), PASSED);
    }).pipe(Effect.provide(NodeServices.layer))
  );

  it.effect("reports ownership, layout, runner, and source violations", () =>
    Effect.gen(function* () {
      const root = yield* makeRepo("test-policy-dirty-", {
        "apps/web/card.tsx": 'const card = "size-[4px]";\n',
        "apps/web/orphan.test.ts": CLEAN_TEST,
        "apps/web/view.test.tsx": CLEAN_TEST,
        "apps/web/view.ts": "const view = true;\n",
        "packages/core/__tests__/value.ts": "const value = 1;\n",
        "packages/core/runner.test.ts":
          'import { Effect } from "effect";\nEffect.runPromise(program);\n',
        "packages/core/runner.ts": "const runner = true;\n",
        "scripts/raw.ts":
          "export function read() {\n  try {\n    return 1;\n  } catch {\n    return 0;\n  }\n}\n",
        "apps/web/store.ts":
          "const store = new Map();\nconst names = Object.keys(value);\n",
        "apps/web/tsconfig.json": BASE_CONFIG,
        "packages/typescript-config/package.json":
          '{"name":"@repo/typescript-config"}\n',
        "tsconfig.json": '{"compilerOptions":{"plugins":[]}}\n',
      });

      assert.deepStrictEqual(yield* checkFixture(root), {
        status: 1,
        stderr: [
          "Every final test must have a colocated .ts Module with the same name; React and TSX behavior belongs in Browser or E2E acceptance:\n  - apps/web/orphan.test.ts\n",
          "Final code must not contain .test.tsx files:\n  - apps/web/view.test.tsx\n",
          "Tests must not use __test__ or __tests__ folders:\n  - packages/core/__tests__/value.ts\n",
          "packages/core/runner.test.ts: return the Effect to @effect/vitest instead of running it.\n",
          `apps/web/store.ts:1: ${RULES["map-set"].message} (map-set)\napps/web/store.ts:2: ${RULES["object-helper"].message} (object-helper)\nscripts/raw.ts:2: ${RULES["try-catch"].message} (try-catch)\nscripts/raw.ts:1: no other module names read: remove its \`export\`, or delete the declaration when this module does not use it either (unused-export)\n`,
          "apps/web/tsconfig.json: remove its plugins array and inherit the shared one, because a plugins array replaces the one it extends.\ntsconfig.json: remove its plugins array and inherit the shared one, because a plugins array replaces the one it extends.\n",
          "apps/web/card.tsx:1: use size-1 instead of size-[4px].\n",
        ],
        stdout: [],
      });
    }).pipe(Effect.provide(NodeServices.layer))
  );

  it.effect.each([
    ["an orphan test", { "apps/web/orphan.test.ts": CLEAN_TEST }],
    [
      "a TSX test",
      {
        "apps/web/view.test.tsx": CLEAN_TEST,
        "apps/web/view.ts": "const view = true;\n",
      },
    ],
    [
      "a nested test folder",
      { "packages/core/__test__/value.ts": "const value = 1;\n" },
    ],
    [
      "a test that runs its Effect",
      {
        "scripts/runner.test.ts":
          'import { Effect } from "effect";\nEffect.runSync(program);\n',
        "scripts/runner.ts": "const runner = true;\n",
      },
    ],
    [
      "an arbitrary value a Tailwind class repeats",
      { "apps/web/card.tsx": 'const card = "ring-[3px]";\n' },
    ],
    [
      "a class string kept in a constant",
      {
        "apps/web/card.tsx":
          'const STYLE = "flex gap-2";\nconst Card = () => <div className={STYLE} />;\n',
      },
    ],
    ["a native Map", { "apps/web/store.ts": "const store = new Map();\n" }],
    [
      "an Object helper",
      { "apps/web/store.ts": "const store = Object.keys(value);\n" },
    ],
    [
      "an export that no other module names",
      { "apps/web/lonely.ts": "export const lonely = 1;\n" },
    ],
    [
      "the @ai-sdk/gateway package",
      {
        "packages/core/model.ts":
          'import { createGateway } from "@ai-sdk/gateway";\n',
      },
    ],
    [
      "typeof-object narrowing",
      {
        "packages/core/guard.ts":
          'const isRecord = (value: unknown) => typeof value === "object";\n',
      },
    ],
    [
      "a dictionary key named twice",
      {
        "packages/internationalization/dictionaries/en.json":
          '{"Exams":{},"Exams":{}}\n',
      },
    ],
  ] as const)("fails for $0 alone", ([, files]) =>
    Effect.gen(function* () {
      const root = yield* makeRepo("test-policy-category-", {
        ...REPO_SHARED_CONFIG,
        "apps/web/value.ts": "const value = 1;\n",
        "packages/core/value.ts": "const value = 1;\n",
        "scripts/tool.ts": "const tool = true;\n",
        "tsconfig.json":
          '{"extends":"./packages/typescript-config/base.json"}\n',
        ...files,
      });

      const result = yield* checkFixture(root);
      assert.strictEqual(result.status, 1);
      assert.strictEqual(result.stderr.length, 1);
      assert.deepStrictEqual(result.stdout, []);
    }).pipe(Effect.provide(NodeServices.layer))
  );

  it.effect("reports unreadable repository sources as typed failures", () =>
    Effect.gen(function* () {
      const path = yield* Path.Path;
      const repository = yield* makeRepo("test-policy-unreadable-", {
        ...REPO_SHARED_CONFIG,
        "apps/web/value.test.ts": CLEAN_TEST,
        "apps/web/value.ts": "export const value = 1;\n",
        "packages/core/_generated/api.ts": "export const api = 1;\n",
        "packages/core/value.ts": "export const value = 1;\n",
        "packages/internationalization/dictionaries/en.json": '{"Common":{}}\n',
        "scripts/tool.ts": "export const tool = true;\n",
        "tsconfig.json":
          '{"extends":"./packages/typescript-config/base.json"}\n',
      });
      const unreadablePaths = Arr.map(
        [
          "apps/web/value.test.ts",
          "scripts/tool.ts",
          "packages/core/_generated/api.ts",
          "packages/internationalization/dictionaries/en.json",
        ],
        (file) => path.join(repository, file)
      );
      const failures = yield* Effect.forEach(unreadablePaths, (target) =>
        checkFixture(repository).pipe(
          Effect.provide(unreadableFile(target)),
          Effect.flip
        )
      );
      assert.deepStrictEqual(
        Arr.map(failures, ({ _tag, message }) => [_tag, message]),
        Arr.map(unreadablePaths, (target) => [
          "RepositoryReadError",
          `Unable to read ${target}.`,
        ])
      );
    }).pipe(Effect.provide(NodeServices.layer))
  );

  it.effect(
    "accepts a declared shared package name and rejects an undeclared one",
    () =>
      Effect.gen(function* () {
        const valid = yield* makeRepo("test-policy-declared-package-", {
          ...NAKAFA_SHARED_CONFIG,
          "apps/web/tsconfig.json":
            '{"extends":"@nakafa/typescript-config/base.json"}\n',
        });
        assert.deepStrictEqual(yield* checkFixture(valid), PASSED);

        const invalid = yield* makeRepo("test-policy-undeclared-package-", {
          ...NAKAFA_SHARED_CONFIG,
          "apps/web/tsconfig.json":
            '{"extends":"@repo/typescript-config/base.json"}\n',
        });
        assert.deepStrictEqual(yield* checkFixture(invalid), {
          status: 1,
          stderr: [
            "apps/web/tsconfig.json: extend a shared configuration that declares the @effect/language-service block, by its @nakafa/typescript-config/ name or by a relative path, or declare the block in a shared configuration that extends nothing.\n",
          ],
          stdout: [],
        });
      }).pipe(Effect.provide(NodeServices.layer))
  );

  it.effect(
    "enforces every shared policy for consumer repositories while skipping owner-only web checks",
    () =>
      Effect.gen(function* () {
        const root = yield* makeRepo("test-policy-consumer-", {
          ...NAKAFA_SHARED_CONFIG,
          "apps/web/badge.tsx": 'const badge = "size-[4px]";\n',
          "apps/web/card.tsx":
            'const STYLE = "flex gap-2";\nexport default function Card() {\n  return <div className={STYLE} />;\n}\n',
          "apps/web/list.ts":
            "const values = [1, 2];\nvalues.map((item) => item);\n",
          "apps/web/lonely.ts": "export const lonely = 1;\n",
          "apps/web/long.ts": `${"const line = 1;\n".repeat(501)}`,
          "apps/web/store.ts": "const store = new Map();\n",
          "apps/web/styles.css": "html:has(.open) { color: red; }\n",
          "apps/www/src/page.tsx": 'const frame = "max-w-7xl";\n',
          "apps/www/src/routes/page.tsx":
            'export function Page() {\n  return useTranslations("Common");\n}\n',
          "docs/conflict.md": "<<<<<<< HEAD\na\n=======\nb\n>>>>>>> main\n",
          "docs/two-words.md": "# Notes\n",
          "package.json": '{"devDependencies":{"effect":"4.0.1"}}\n',
          "packages/backend/confect/tables/users.ts":
            'import { generateText } from "ai";\nvoid generateText;\n',
          "packages/core/model.ts":
            'import { createGateway } from "@ai-sdk/gateway";\n',
          "packages/internationalization/dictionaries/en.json":
            '{"Exams":{},"Exams":{}}\n',
          "scripts/osv": "echo local\n",
          "tsconfig.json":
            '{"extends":"./packages/typescript-config/base.json","compilerOptions":{"jsx":"preserve","noEmit":true,"strict":true,"target":"es2022"},"include":["**/*.ts","**/*.tsx"]}\n',
        });
        const owner = yield* makeRepo("test-policy-consumer-owner-", {
          "package.json": '{"devDependencies":{"effect":"4.0.2"}}\n',
          "packages/typescript-config/base.json": OWNER_GLOBAL_DATE_CONFIG,
          "scripts/osv": "echo owner\n",
        });

        const consumer = yield* checkFixture(root, owner);
        assert.strictEqual(consumer.status, 1);
        assert.deepStrictEqual(consumer.stdout, []);
        const consumerOutput = Arr.join(Arr.map(consumer.stderr, String), "\n");
        for (const expected of [
          "apps/web/list.ts:2:",
          "array-method",
          "apps/web/store.ts:1:",
          "map-set",
          LONG_MODULE_ERROR,
          "apps/web/lonely.ts:1: no other module names lonely",
          "apps/web/card.tsx:1: STYLE keeps class strings in a constant",
          "docs/conflict.md:1:",
          'packages/typescript-config/base.json: set globalDate to "error"',
          "scripts/osv differs from the copy in the repository that owns this check",
          "effect is pinned at 4.0.1 here and at 4.0.2",
        ]) {
          assert.include(consumerOutput, expected);
        }
        const ownerOnlyMarkers = [
          "@ai-sdk/gateway",
          "use size-1 instead of size-[4px]",
          "read the page's frame from shared/page/width.ts",
          "html, body or :root",
          "Exams is named more than once",
          "reads the Common messages",
          'imports "ai"',
          "two-words.md names more than one word",
        ];
        for (const skipped of ownerOnlyMarkers) {
          assert.notInclude(consumerOutput, skipped);
        }
        const ownerOutput = Arr.join(
          Arr.map((yield* checkFixture(root, root)).stderr, String),
          "\n"
        );
        for (const marker of ownerOnlyMarkers) {
          assert.include(ownerOutput, marker);
        }
      }).pipe(Effect.provide(NodeServices.layer))
  );

  it.effect(
    "compares the rule decisions with the repository that owns the check",
    () =>
      Effect.gen(function* () {
        const path = yield* Path.Path;
        const root = yield* makeRepo("test-policy-judged-", {
          ...NAKAFA_SHARED_CONFIG,
          "apps/web/long.ts": `${"const line = 1;\n".repeat(501)}`,
          "apps/web/tsconfig.json":
            '{"extends":"@nakafa/typescript-config/base.json"}\n',
          "docs/two-words.md": "# Notes\n",
        });
        const owner = yield* makeRepo("test-policy-owner-", {
          "packages/typescript-config/base.json": OWNER_GLOBAL_DATE_CONFIG,
        });

        assert.deepStrictEqual(yield* checkFixture(root, owner), {
          status: 1,
          stderr: [
            LONG_MODULE_ERROR,
            'packages/typescript-config/base.json: set globalDate to "error" in diagnosticSeverity, as the repository that owns this check decides it, so both repositories enforce the same rules.\n',
          ],
          stdout: [],
        });
        assert.deepStrictEqual((yield* checkFixture(root, root)).stderr, [
          LONG_MODULE_ERROR,
          "docs/two-words.md: two-words.md names more than one word. Name every file and folder with one domain word, and group a longer capability under its own folder.\n",
        ]);
        const plain = yield* makeRepo("test-policy-plain-", {
          "packages/typescript-config/base.json": "{}\n",
        });
        assert.deepStrictEqual((yield* checkFixture(root, plain)).stderr, [
          LONG_MODULE_ERROR,
        ]);
        const missing = yield* checkFixture(
          root,
          path.join(owner, "absent")
        ).pipe(Effect.flip);
        assert.deepStrictEqual(
          [missing._tag, missing.message],
          [
            "SharedPackageError",
            "packages/typescript-config/base.json of the repository that owns this check is missing or unreadable, so its rule decisions cannot be compared.",
          ]
        );
      }).pipe(Effect.provide(NodeServices.layer))
  );

  it.effect.each([
    [
      "is missing",
      {
        "apps/web/value.ts": "export const value = 1;\n",
        "packages/typescript-config/base.json": BASE_CONFIG,
      },
      "packages/typescript-config/package.json is missing or unreadable, so the compiler configuration policy cannot name the shared package.",
    ],
    [
      "names no package",
      {
        ...sharedPackageFiles('{"version":"0.1.0"}\n'),
        "apps/web/value.ts": "export const value = 1;\n",
      },
      "packages/typescript-config/package.json must be JSON with a string name, so the compiler configuration policy cannot name the shared package.",
    ],
  ] as const)(
    "fails with a typed error when the shared package file $0",
    ([, files, expected]) =>
      Effect.gen(function* () {
        const root = yield* makeRepo("test-policy-shared-package-", files);
        const failure = yield* checkFixture(root).pipe(Effect.flip);
        assert.deepStrictEqual(
          [failure._tag, failure.message],
          ["SharedPackageError", expected]
        );
      }).pipe(Effect.provide(NodeServices.layer))
  );
});
