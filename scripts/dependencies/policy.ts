import { Array as Arr, Schema } from "effect";

/** The exact specs one reviewed dependency may declare. */
const ApprovedSpecsSchema = Schema.Union([
  Schema.Struct({ allowed: Schema.NonEmptyArray(Schema.String) }),
  Schema.Struct({ approved: Schema.String }),
]);

/** The manifests that must declare one reviewed dependency. */
const DeclarationOwnersSchema = Schema.Union([
  Schema.Struct({ declarationPaths: Schema.Array(Schema.String) }),
  Schema.Struct({ minimumDeclarations: Schema.Finite }),
]);

const DependencyNameSchema = Schema.Struct({ dependency: Schema.String });

type DependencyHold = typeof ApprovedSpecsSchema.Type &
  typeof DeclarationOwnersSchema.Type &
  typeof DependencyNameSchema.Type;

/** The exact package manager the root manifest pins for every checkout and workflow job. */
export const PACKAGE_MANAGER = "bun@1.4.5";
/**
 * The exact Node release the root manifest downloads. A workflow job that does
 * not check out the repository cannot read the manifest, so it names the same
 * release and the workflow checks compare it with this value.
 */
export const NODE_RUNTIME_VERSION = "26.14.0";
const CONTRACT_PACKAGE_VERSION = "10.0.0";
/** Effect and its platform and test packages move as one exact cohort. */
export const EFFECT_COHORT_VERSION = "4.2.0";
/**
 * Effect packages that only dependencies declare: the Confect CLI's platform
 * packages and the Confect server's AI providers. An override keeps each one
 * in the exact cohort.
 */
export const EFFECT_COHORT_OVERRIDES = [
  "@effect/ai-openai-compat",
  "@effect/ai-openrouter",
  "@effect/platform-node",
  "@effect/platform-node-shared",
] as const;
/** The tsrs release that the pinned @effect/tsgo patches, which every manifest takes from the catalog. */
export const TSRS_VERSION = "7.1.0-beta.tsrs9";
/** The Vitest runner, coverage, and UI packages move as one catalog cohort. */
export const VITEST_COHORT_VERSION = "5.1.2";
/**
 * The AI SDK core and the Convex AI gateway provider move as one catalog
 * cohort, and each bump rechecks the gateway module's provider contracts
 * (confect/gateway). The provider brings its own provider packages, so the
 * lockfile holds more than one version of @ai-sdk/provider and
 * @ai-sdk/provider-utils.
 */
export const AI_SDK_COHORT = {
  "@convex-dev/ai-sdk-provider": "0.3.0",
  ai: "7.0.187",
} as const;
/**
 * Alchemy's packages move as one exact cohort. Alchemy 2 is a beta whose releases
 * break interfaces, so each manifest names the exact release, and every package of
 * the cohort is the same release.
 */
export const ALCHEMY_COHORT = {
  "@alchemy.run/cloudflare": "2.0.0-beta.87",
  "@alchemy.run/cloudflare-runtime": "2.0.0-beta.87",
  "@alchemy.run/github": "2.0.0-beta.87",
  alchemy: "2.0.0-beta.87",
} as const;
/**
 * Tiptap moves as one exact cohort, and the workspace catalog does not hold it, so
 * each manifest pins it exactly. Every Tiptap package that a workspace declares is
 * held to this one version (ADR 0028). A bump changes this line and then every
 * manifest that pins the cohort: the policy test reports each declaration that still
 * holds the old version, so none is missed.
 */
const TIPTAP_COHORT_VERSION = "3.35.1";
/**
 * The Tiptap packages each manifest declares. The editor package holds the schema of
 * an assessment document, the design system holds the Memory and learner editors and their one link, and the web app
 * declares `@tiptap/pm` alone. The backend declares the packages that its bundle imports
 * by name: the Convex bundle resolves each one from the backend, and the isolated linker does
 * not link a workspace package's dependencies into another workspace (ADR 0028).
 */
const TIPTAP_DECLARATIONS: readonly (readonly [string, readonly string[]])[] = [
  ["apps/www/package.json", ["@tiptap/pm"]],
  [
    "packages/backend/package.json",
    [
      "@tiptap/core",
      "@tiptap/extension-bold",
      "@tiptap/extension-code",
      "@tiptap/extension-italic",
      "@tiptap/extension-link",
      "@tiptap/extension-list",
      "@tiptap/extension-subscript",
      "@tiptap/extension-superscript",
      "@tiptap/extension-table",
      "@tiptap/extension-underline",
      "@tiptap/starter-kit",
    ],
  ],
  [
    "packages/design-system/package.json",
    [
      "@tiptap/core",
      "@tiptap/extension-file-handler",
      "@tiptap/extension-highlight",
      "@tiptap/extension-link",
      "@tiptap/extension-list",
      "@tiptap/extension-underline",
      "@tiptap/extensions",
      "@tiptap/markdown",
      "@tiptap/pm",
      "@tiptap/react",
      "@tiptap/starter-kit",
      "@tiptap/suggestion",
    ],
  ],
  [
    "packages/editor/package.json",
    [
      "@tiptap/core",
      "@tiptap/extension-bold",
      "@tiptap/extension-code",
      "@tiptap/extension-italic",
      "@tiptap/extension-link",
      "@tiptap/extension-list",
      "@tiptap/extension-subscript",
      "@tiptap/extension-superscript",
      "@tiptap/extension-table",
      "@tiptap/extension-underline",
      "@tiptap/pm",
      "@tiptap/starter-kit",
    ],
  ],
];
/**
 * Confect moves with the Effect cohort: 10.6.0 admits only effect ~4.1.0. The
 * catalog holds `@confect/core`, and each manifest pins the rest exactly.
 */
const CONFECT_COHORT_VERSION = "10.6.0";
/**
 * UI SDK is the design system's one primitive layer (ADR 0049). It is in beta, so its core and its React parts move
 * together on one exact release: a beta may change a part between releases, and the two share one copy of the core,
 * which two versions would split.
 */
const UI_SDK_COHORT_VERSION = "0.1.0-beta.23";
/** The UI SDK packages the design system pins, the only workspace that imports them. */
const UI_SDK_DECLARATIONS: readonly (readonly [string, readonly string[]])[] = [
  ["packages/design-system/package.json", ["@ui-sdk/core", "@ui-sdk/react"]],
];
/** The Confect packages each manifest pins: the web app's client and the backend's server, CLI and tests. */
const CONFECT_DECLARATIONS: readonly (readonly [string, readonly string[]])[] =
  [
    ["apps/www/package.json", ["@confect/js", "@confect/react"]],
    [
      "packages/backend/package.json",
      ["@confect/cli", "@confect/server", "@confect/test"],
    ],
  ];

/** Holds every package of one exact cohort at its version, in each manifest that declares it. */
function exactCohortHolds(
  version: string,
  declarations: readonly (readonly [string, readonly string[]])[]
): readonly DependencyHold[] {
  return Arr.map(
    Arr.dedupe(Arr.flatMap(declarations, ([, packages]) => packages)),
    (dependency) => ({
      approved: version,
      declarationPaths: Arr.map(
        Arr.filter(declarations, ([, packages]) =>
          Arr.contains(packages, dependency)
        ),
        ([path]) => path
      ),
      dependency,
    })
  );
}

/**
 * Sixteen transitive overrides in the root `package.json` hold a version for a reason
 * that no manifest states. `capnp-es` 0.0.17 replaces the 0.0.16 that
 * `@alchemy.run/cloudflare-runtime` 2.0.0-beta.87 still pins, since `^0.0.16` holds
 * one patch: 0.0.16 grows a single-segment message by each allocation and copies it
 * whole, so encoding the workerd config of the www preview, about 67 MB of server
 * modules, took 54 seconds, twice per build; 0.0.17 doubles the segment and takes
 * about one second; https://github.com/alchemy-run/alchemy/issues/3452 asks Alchemy
 * to take 0.0.17, which ends this override. `seroval` 1.8.4 and `seroval-plugins`
 * 1.8.0 are one copy each
 * for TanStack Start's serializer, its web plugins, and the prerender
 * (`apps/www/prerender.config.ts`): the TanStack packages declare `^1.6.7`, and Bun
 * kept their nested 1.6.8 copies, which GHSA-9wx9-5pv9-3349 and GHSA-f86p-h4j2-7qgj
 * affect, when the web app moved. `prosemirror-model` 1.25.13 and `prosemirror-transform`
 * 1.12.7 are the one copy each that the ProseMirror packages of `@tiptap/pm` and the
 * backend's step folding share: Bun kept the packages' nested copies when the backend
 * moved (transform 1.12.2 at 1.12.4, model 1.25.12 at 1.25.13), and a node or step made
 * by one copy fails `instanceof` checks against the other. `convex-helpers`
 * 0.1.137 keeps one copy for every Convex component: @convex-dev/aggregate 0.4.0 pins
 * 0.1.128 exactly, the Agent and Workflow peers need ^0.1.127, and the Workpool peer
 * needs ^0.1.94: the override replaces aggregate's exact pin, and one copy satisfies
 * every other range. KaTeX 0.19.1, the design system's own, replaces the ^0.16.0 that
 * micromark-extension-math 3.1.0, its latest release, declares: every 0.16 release is
 * affected by GHSA-238p-pmpm-9mq7, which 0.18.2 fixes. `glob` 14.0.7, `minimatch`
 * 11.0.10, `cross-spawn` 7.1.2, `engine.io` 6.6.13, and `ws` 8.23.1 clear live OSV
 * advisories (GHSA-qxr8-q827-836c, GHSA-c859-jr93-m5j4, GHSA-cf2h-pxjq-68xw,
 * GHSA-hqmv-qgp3-jx75, GHSA-ghv9-86vm-4v8m, GHSA-v775-f652-7rv6, GHSA-37g9-w4hg-h9qr)
 * in transitive dependency ranges. `css-what` 8.1.0 clears GHSA-2xp8-p559-r942,
 * GHSA-4x64-245j-54h4 and GHSA-9j36-46c5-8qff, which every 6.x release carries:
 * afdocs 0.24.0, its latest release, takes node-html-parser ^7.1.0, whose css-select
 * ^5.1.0 asks for css-what ^6.1.0, and only css-select 7, under node-html-parser 9,
 * moves to css-what 8. css-what 8 is ESM-only, which css-select 5's CommonJS loads
 * through require of an ES module on Node 26 and Bun; it parses and stringifies the
 * same selector AST, and 7.0.0, the re-release of 6.2.0, adds legacy pseudo-element
 * parsing, which css-select already refuses. `domutils` 4.1.0 clears six live OSV
 * advisories (GHSA-42h4-gpjh-8xhf, GHSA-5pwf-qwq7-cwxj, GHSA-67qx-9g9r-35qr,
 * GHSA-f3vc-4w2g-4762, GHSA-pvqx-4ghw-x6gp, GHSA-qx47-vpjg-465w) in css-select 5.2.2
 * and htmlparser2 10.1.0 (which load ESM-only domutils 4 via require of an ES module
 * on Node 26 and Bun). `parse5` 8.1.1 clears GHSA-wp8c-jm64-5g84 under jsdom 31.0.1.
 * `semver` 7.8.6 clears GHSA-rfgr-cjwv-66j6 across both 6.x (@babel/core) and 7.x
 * callers. The other transitive versions come from their dependents' own ranges.
 */
export const DEPENDENCY_HOLDS: readonly DependencyHold[] = [
  {
    approved: "catalog:",
    dependency: "effect",
    minimumDeclarations: 1,
  },
  {
    approved: "catalog:",
    dependency: "@effect/platform-bun",
    minimumDeclarations: 1,
  },
  {
    approved: "catalog:",
    dependency: "@confect/core",
    minimumDeclarations: 1,
  },
  {
    approved: "catalog:",
    dependency: "@effect/platform-node",
    minimumDeclarations: 1,
  },
  {
    approved: "catalog:",
    dependency: "@effect/vitest",
    minimumDeclarations: 1,
  },
  { approved: "catalog:", dependency: "vitest", minimumDeclarations: 1 },
  {
    approved: "catalog:",
    dependency: "@vitest/coverage-istanbul",
    minimumDeclarations: 1,
  },
  { approved: "catalog:", dependency: "@vitest/ui", minimumDeclarations: 1 },
  {
    approved: "1.4.0",
    dependency: "@polar-sh/sdk",
    minimumDeclarations: 1,
  },
  {
    approved: "0.5.0",
    dependency: "@convex-dev/workpool",
    minimumDeclarations: 1,
  },
  {
    approved: "0.76.0",
    dependency: "@effect/tsgo",
    minimumDeclarations: 1,
  },
  {
    allowed: [TSRS_VERSION, "catalog:"],
    dependency: "tsrs",
    minimumDeclarations: 1,
  },
  { approved: "catalog:", dependency: "ai", minimumDeclarations: 1 },
  {
    approved: "catalog:",
    dependency: "@convex-dev/agent",
    minimumDeclarations: 1,
  },
  {
    approved: "catalog:",
    dependency: "@convex-dev/ai-sdk-provider",
    minimumDeclarations: 1,
  },
  {
    approved: "2.1.0",
    dependency: "@convex-dev/auth",
    minimumDeclarations: 1,
  },
  {
    approved: "9.8.2",
    dependency: "@react-three/fiber",
    minimumDeclarations: 1,
  },
  {
    approved: CONTRACT_PACKAGE_VERSION,
    declarationPaths: [
      "apps/www/package.json",
      "packages/backend/package.json",
      "packages/contents/package.json",
      "packages/email/package.json",
      "packages/internationalization/package.json",
      "packages/seo/package.json",
    ],
    dependency: "@nakafa/aksara-contracts",
  },
  {
    approved: "26.6.11",
    dependency: "@types/node",
    minimumDeclarations: 1,
  },
  // The marked that @tiptap/markdown lexes with: 3.35.1 depends on marked ^17.0.1.
  // The Memory page reads stored Markdown with the same lexer, so a row says what
  // the editor shows; it moves with the editor's lexer, which plain.test.ts checks,
  // never with the latest.
  {
    approved: "npm:marked@^17.0.1",
    dependency: "marked-tiptap",
    minimumDeclarations: 1,
  },
  // The collab plugin that steps sync uses (ADR 0028). Tiptap 3.35.1 does not
  // ship it: @tiptap/pm exports no collab entry. It is MIT, depends on prosemirror-state alone, and its last
  // release is 1.3.1 of 17 May 2023, so it is pinned exactly, as Tiptap is. The
  // design system installs its extension, and the sync loop of the web app
  // reads the same plugin's state.
  {
    approved: "1.3.1",
    declarationPaths: [
      "apps/www/package.json",
      "packages/design-system/package.json",
    ],
    dependency: "prosemirror-collab",
  },
  // The model and the transform that the server folds stored steps with (ADR
  // 0028). They are the versions that `@tiptap/pm` 3.35.0 resolves in
  // `bun.lock` (the transform through its root override), so the server applies
  // a step with the code the editors run. Transform 1.12.6 and 1.12.7 change
  // dropPoint and the appending of a sliced mapping, not Step.fromJSON or apply.
  {
    approved: "1.25.13",
    declarationPaths: ["packages/backend/package.json"],
    dependency: "prosemirror-model",
  },
  {
    approved: "1.12.7",
    declarationPaths: ["packages/backend/package.json"],
    dependency: "prosemirror-transform",
  },
  ...exactCohortHolds(TIPTAP_COHORT_VERSION, TIPTAP_DECLARATIONS),
  ...exactCohortHolds(CONFECT_COHORT_VERSION, CONFECT_DECLARATIONS),
  ...exactCohortHolds(UI_SDK_COHORT_VERSION, UI_SDK_DECLARATIONS),
];

export const SCRIPT_DEPENDENCY_HOLDS = [
  {
    // bunx installs React Doctor into a throwaway directory outside the lockfile,
    // so the script pins its exact release.
    approved: "bunx react-doctor@0.9.23",
    manifestPath: "apps/www/package.json",
    script: "doctor",
  },
];

const IN_EFFECT = "the matching module of effect";

/**
 * Packages whose job Effect or the platform now does, each with what to use
 * instead. No first-party manifest declares one, so one cannot come back.
 */
export const OBSOLETE_DEPENDENCIES = {
  "@effect/cluster": IN_EFFECT,
  "@effect/experimental": IN_EFFECT,
  "@effect/language-service": "@effect/tsgo, which patches the native compiler",
  typescript:
    "tsrs, patched by @effect/tsgo: its compiler, language server, and API (tsrs/sync, tsrs/ast) replace the TypeScript package",
  "@effect/platform": IN_EFFECT,
  "@effect/rpc": IN_EFFECT,
  "@effect/sql": IN_EFFECT,
  "@effect/workflow": IN_EFFECT,
  "date-fns":
    "useFormatter or formatterOf with a FORMATS name from packages/internationalization/src/formats.ts, and DateTime and Duration from effect",
  nanoid: "randomUuid from @repo/utilities/uuid",
  next: "TanStack Start and TanStack Router, which the www app runs on",
};

/**
 * Packages that bun.lock must not resolve, each with what replaced it. Hono
 * stays only as an optional peer that convex-helpers declares (ADR 0029).
 */
export const RETIRED_LOCK_PACKAGES = {
  hono: "the Confect router with Effect HttpApi (ADR 0029)",
};
