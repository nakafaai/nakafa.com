import { AI_SDK_COHORT } from "#scripts/dependencies/policy";

/**
 * The upstream release that was last reviewed for each held dependency, with the
 * reason the hold stays. `bun run bump-deps` reports a registry whose latest
 * release is newer than its review, so a new release is reviewed before it lands.
 */
export const REGISTRY_REVIEWS = [
  [
    "alchemy@latest",
    "2.0.0-beta.88",
    "2.0.0-beta.88 is the latest release and the adopted one. It peers effect ~4.2.0 and moves with that cohort. Its breaking changes land outside the Nakafa stack (AI harnesses, Domain, AWS, Azure, containers, state encryption), it hardens telemetry, state and dev-mode handling, and @alchemy.run/cloudflare-runtime now takes capnp-es ^0.0.17 (alchemy-run/alchemy#3452 closed), which ends the root capnp-es override. The stack (apps/www/alchemy.run.ts and apps/www/deploy) typechecks against it. Checked 12 December 2026.",
  ],
  [
    "effect@latest",
    "4.2.1",
    "Effect 4.2.1 is the latest release and the adopted cohort (EFFECT_COHORT_VERSION), a patch over 4.2.0, whose Yaml.parse Result, ChildProcessHandle.exitStatus and FileSystem.remove DirectoryNotEmpty are adopted. repos/effect is updated to the 4.2.1 source. Confect 10.6.0, Alchemy 2.0.0-beta.88 and @nakafa/aksara-contracts 9.0.0 typecheck and pass all tests on it, and Bun resolves the contracts' Effect peer to the workspace's one 4.2.1 copy, so no second Effect is installed. The compiler cohort moved to @effect/tsgo 0.77.1 on tsrs 7.1.0-rc.3. Checked 12 December 2026.",
  ],
  [
    "@effect/platform-node@latest",
    "4.2.1",
    "@effect/platform-node follows the Effect cohort and moves with effect@latest; 4.2.1 is the adopted release.",
  ],
  [
    "@effect/platform-node-shared@latest",
    "4.2.1",
    "@effect/platform-node-shared follows the Effect cohort and moves with effect@latest; 4.2.1 is the adopted release.",
  ],
  [
    "@effect/vitest@latest",
    "4.2.1",
    "@effect/vitest follows the Effect cohort and moves with effect@latest; 4.2.1 is the adopted release.",
  ],
  [
    "@effect/ai-openai-compat@latest",
    "4.2.1",
    "@effect/ai-openai-compat follows the Effect cohort and moves with effect@latest; 4.2.1 is the adopted release.",
  ],
  [
    "@effect/ai-openrouter@latest",
    "4.2.1",
    "@effect/ai-openrouter follows the Effect cohort and moves with effect@latest; 4.2.1 is the adopted release.",
  ],
  [
    "@effect/platform-bun@latest",
    "4.2.1",
    "@effect/platform-bun follows the Effect cohort and moves with effect@latest; 4.2.1 is the adopted release.",
  ],
  [
    "@confect/core@latest",
    "11.1.0",
    "Confect 11.1.0 is the latest release and the adopted cohort (CONFECT_COHORT_VERSION). 11.0.0 binds every table read and write to a generated table module (_generated/tables/<name>), so each db.table(\"x\") reads the table's handle and a table definition module never imports a handle; FunctionImpl, GroupImpl and MiddlewareImpl come from _generated/server without the schema argument; TestConfect.layer and the mutation layer take the schema as a type argument and the generated tableNames, and the action layer and the DatabaseReader and DatabaseWriter layers take it as a type argument; tagged errors are nominal; and the generated spec imports GroupSpec as GroupSpec_, which the refs generator (scripts/refs/assembly.ts) now reads from the import. 11.1.0 requires effect ~4.2.0 and adds Dependency.layer and confect/dependencies.ts, which no group needs yet. Checked 12 December 2026.",
  ],
  [
    "@effect/tsgo@latest",
    "0.77.1",
    "Compiler patching moves with tsrs and Effect, and every rule is decided in packages/typescript-config/base.json, which Aksara's rule block matches (docs/adr/0021-rules.md). 0.77.1 is the latest release and the adopted one: it patches tsrs 7.1.0-rc.3 (its upstream table no longer lists 7.1.0-beta.tsrs9), moves its own Effect to 4.2.1, recognizes data-first dual calls again, reports flatMapMapToZipWith only for a constant inner effect, and no longer reports writes to process.env. It adds no rule. Checked 12 December 2026.",
  ],
  [
    "vitest@latest",
    "5.1.2",
    "The Effect 4 test adapter requires Vitest 5; @effect/vitest 4.2.0 admits >=5.0.0 <6.0.0. 5.1.2 is the latest release and the adopted one. Checked 2 December 2026.",
  ],
  [
    "@vitest/coverage-istanbul@latest",
    "5.1.2",
    "Coverage must match the supported Vitest runner; 5.1.2 peers vitest 5.1.2 exactly. Checked 2 December 2026.",
  ],
  [
    "@vitest/ui@latest",
    "5.1.2",
    "The test UI must match the supported Vitest runner; 5.1.2 peers vitest 5.1.2 exactly. Checked 2 December 2026.",
  ],
  [
    "@nakafa/aksara-contracts@latest",
    "9.1.1",
    "nakafa.com holds 9.0.0 until #3009 merges: the 9.1 and later contracts, 10.0.0 next, land with #3009's marketing renderers. 9.1.0 adds the marketing page contracts and six marketing components to the Visual Catalog (aksara#1108), and the catalog contract requires a renderer for every component Aksara may publish, so no release after 9.0.0 can land without them. 9.1.1 itself only releases the Effect 4.2 and @effect/tsgo 0.76 source changes (aksara#1116). Checked 12 December 2026.",
  ],
  [
    "tsrs@latest",
    "7.1.0-rc.3",
    "tsrs is the Rust port of the TypeScript 7.1 checker, pinned to 7.1.0-rc.3, the newest release that @effect/tsgo 0.77.1 patches. 7.1.0-rc.3 is the latest release and the adopted one, because every typecheck runs the patched compiler. Checked 12 December 2026.",
  ],
  [
    "ai@latest",
    "7.1.5",
    "AI SDK packages move as one reviewed cohort. 7.1.5 is the latest release and the adopted one. @convex-dev/agent 0.7.11 peers ai ^7.0.129, the gateway provider 0.3.1 peers ^7.0.105, and the gateway module (confect/gateway) typechecks against it. Checked 12 December 2026.",
  ],
  [
    "@convex-dev/ai-sdk-provider@latest",
    AI_SDK_COHORT["@convex-dev/ai-sdk-provider"],
    "The Convex AI gateway provider moves with the AI SDK cohort; each bump rechecks the gateway module (confect/gateway).",
  ],
  [
    "@convex-dev/agent@latest",
    "0.7.12",
    "The Agent is held at 0.7.11. 0.7.12 types extractText and isTool with a MessageLike whose parts declare providerExecuted, toolCallId, approvalId, approved and isAutomatic without undefined, so the component's own MessageDoc message no longer fits them under exactOptionalPropertyTypes (convex/agent#681), and the sealed module (confect/nina/sealed.ts) calls both on every opened message. 0.7.12 also changes what the sealed module mirrors: text and vector search leave out failed, stopped and tool messages, saveMessages returns whether a save repeated, a reply already given to a prompt is returned again without the model, images move to file storage, and durable generations arrive. Adopt it once #681 ships, mirroring those reads in confect/nina/sealed/context.ts. Checked 12 December 2026.",
  ],
  [
    "@convex-dev/auth@latest",
    "2.1.0",
    "Convex Auth v2, the auth that Convex recommends for Convex apps: sessions, the Google method, and the username and password method that school accounts sign in with (confect/auth/core). 2.1.0 is the latest release and the adopted one. It adds deleteUser to the OAuth components, which the last step of an account deletion calls for the Google component (confect/auth/deletion/finalize), and hands the ID token's hd claim to the user callbacks as profile.hostedDomain, which GoogleProfile names because the callbacks' argument validator refuses a field it does not name (confect/auth/methods). The core keeps the session lifetimes in a one-row ttlConfig table, read at each session start and refresh and written only when a lifetime changes. It offers no public custom sign-in method (convex/convex-auth#900), so agent grants are Nakafa's own tokens signed with ctx.auth.signJwt, and the password component has no deletion by user yet (convex/convex-auth#924), so a deleted school account's password hash stays until a release adds one. Checked 20 November 2026.",
  ],
  [
    "@react-three/fiber@latest",
    "9.8.2",
    "Fiber stays on 9.8.2, the latest release. Fiber 9 builds every Canvas root with the THREE.Clock that three r183 deprecated, so each canvas logs one console notice, which apps/www/e2e/support/scene.ts allows as that exact line. No dependency patch removes it, because scripts/check/patches.ts refuses every patch. Fiber 10 removes the Clock (pmndrs/react-three-fiber#3741) and exists only as alpha and canary. When @latest moves to 10: adopt it, move the labs from state.clock to the timer, and delete the allowance in scene.ts. Checked 14 November 2026.",
  ],
  [
    "@polar-sh/sdk@latest",
    "1.6.0",
    "1.6.0 is the latest release and the adopted one. It keeps node:timers/promises in the @polar-sh/sdk/outpost and metering Redis queue subpaths, which nothing here imports: an esbuild bundle of every @polar-sh/sdk and @polar-sh/sdk/2026-10 entry the backend imports holds none of them, so it still bundles in Convex's default runtime. Checked 12 December 2026.",
  ],
  [
    "@convex-dev/workpool@latest",
    "0.5.1",
    "0.5.1 is the latest release and the adopted one. Workflow 0.5.1 admits @convex-dev/workpool ^0.5.0. 0.5.1 frees the slot of a mutation job whose completion fails, retries that completion once from its stored arguments and then puts the work in a dead-letter queue (deadLetter:list, deadLetter:retry, deadLetter:discard), and completes canceled work through the queue within maxParallelism. Jobs stuck under 0.5.0 stay stuck until recovery:recoverLegacyCompletions runs once on each deployment after the deploy. Checked 12 December 2026.",
  ],
  [
    "@types/node@26",
    "26.6.12",
    "The root, API and MCP manifests declare the Node 26 types (#1872): the scripts and tooling run on Node 26, and the API and MCP Workers run on workerd. The backend declares no Node types, so its Node actions on node.nodeVersion 24 (packages/backend/convex.json) gain no Node 26 API from this. Checked 12 December 2026.",
  ],
  [
    "node@26",
    "26.15.0",
    "Node 26 is the Active LTS line since 28 October 2026, and the tooling, CI and devEngines run it. 26.15.0 is the latest release of 7 December 2026. Convex Node actions stay on 24 until a dev deployment proves 26. Checked 12 December 2026.",
  ],
  [
    "@biomejs/biome@latest",
    "2.6.10",
    "Biome formats and lints every authored module through Ultracite 8.3.2, which pins and configures it. 2.6.10 is the latest release and the adopted one, and the repository formats and lints clean on it. Checked 5 December 2026.",
  ],
  [
    "react-doctor@latest",
    "0.9.23",
    "The local scanners move as one reviewed cohort. The doctor script installs only releases older than a day, so it takes a release once that release has settled. 0.9.23, released 13 November 2026, is the adopted one: since 0.9.18 the releases narrow existing rules (an effect cleanup that only reads a local binding counts as empty, button type keywords in any case), pin the hooks plugin the lockfile resolves, and bound the duplicate-JSX analysis so it finishes on a large project. Checked 14 November 2026.",
  ],
];
