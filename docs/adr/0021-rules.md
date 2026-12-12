# ADR 0021: Which Check Owns A Rule, And Which Compiler Rules Stay Off

> Superseded in part by [ADR 0037](0037-cloudflare.md) and [ADR 0036](0036-boundary.md): the framework examples of this record describe the retired build, and the Start stack on Cloudflare owns the framework rules now.

## Decision

Two checks enforce the Effect-native standard, and each rule has one owner.

- The Effect compiler plugin (`packages/typescript-config`) judges every authored
  module the same way. Its only file scope is a per-file override list, which
  this repository does not use. So a compiler rule is an error everywhere, or it
  is off.
- The source check (`scripts/check`) owns every rule that must recognize a place
  by its construction: a React module, a framework configuration file, a test, a
  Convex handler, a function that runs in the browser page.

A rule moves to the source check when a framework requires the form somewhere.
It never gets an allowlist, a baseline, or a suppression.

### Compiler rules that stay off

| Rule                                                           | Sites measured | Why it stays off                                                                                                                                                                                                                                                                                      |
| -------------------------------------------------------------- | -------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `asyncFunction`                                                | 2,969          | The framework requires `async` for cached functions and Server Functions. The source rule `promise` judges the domain folders instead                                                                                                                                                                 |
| `strictBooleanExpressions`                                     | 2,604          | The plugin files it under style. Its fixes are plain comparisons, not Effect, across 1,051 files                                                                                                                                                                                                      |
| `missingPipeableSignature`                                     | 479            | 11 framework exports can never take a data-last form                                                                                                                                                                                                                                                  |
| `newPromise`                                                   | 30             | 28 are test doubles that must be Promises at a Promise-typed seam, and 2 run in the browser page. The source rule `new-promise` judges the rest of the code                                                                                                                                           |
| `newSchemaClass`                                               | 1,104          | `X.make(...)` builds a tagged error nine frames deeper than `new X(...)`. With the engine's limit of ten frames the stack keeps 1 application frame of 5 (measured)                                                                                                                                   |
| `strictEffectProvide`                                          | 1,576          | The rule expects a disable comment at every real entry point. Each Convex function, route handler, script main, and test provides its layer at its own entry point (412 files), and this repository has no disable comments. `multipleEffectProvide` is an error                                      |
| `schemaSync`                                                   | 531            | 486 are test fixtures, where no Effect runner may run, and the rest sit in a synchronous render, a module-level constant, or a plain helper, where the Result form would only spell the same throw differently. `schemaSyncInEffect` is an error, so a synchronous codec inside an Effect is rejected |
| `processEnv`                                                   | 89             | The bundler inlines only a literal `NAME` read of an environment object into the browser bundle, so the environment contract modules pass literal reads to `readEnvironment`. The source rule `env` judges every other read                                                                           |
| `nodeBuiltinImport`                                            |                | Framework configuration needs a Node path, a platform HTTP server needs Node's `createServer`, and a fixture that signs synchronously needs Node's Ed25519 `sign`. The source rule `node-module` judges nine Node modules and keeps those three places by construction                                |
| `unstableApiUsage`, `experimentalApiUsage`, `apiStabilityLeak` |                | Effect moves as one exact cohort that is reviewed at every upgrade, so an unstable Effect module in a signature is not a leak here                                                                                                                                                                    |

### Compiler rules that `@effect/tsgo` 0.52 and 0.53 add

`@effect/tsgo` 0.52 and 0.53 add nine rules. `packages/typescript-config/base.json`
decides each one, in the same way in both repositories. A rule that duplicates a
source check stays off, and its row names that check as the owner.

| Rule                        | Decision | Owner, or the reason it stays off                                                                                                                                                                                                                                                |
| --------------------------- | -------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `effectSleepZeroToYieldNow` | error    | Fixed at its source: a zero-duration `Effect.sleep` becomes `Effect.yieldNow`                                                                                                                                                                                                    |
| `errorPayloadShadowsName`   | error    | Fixed at its source: an error payload field named `name` is renamed, so the error keeps its own name                                                                                                                                                                             |
| `flatMapToTap`              | error    | Fixed at its source: a `flatMap` that runs an effect and returns its input becomes `Effect.tap`, with the same error and requirement types                                                                                                                                       |
| `schemaClassMissingBrand`   | error    | Fixed at its source: every Schema class carries a brand as its second type argument. See the brand paragraph below                                                                                                                                                               |
| `preferEffectArray`         | off      | Owner: the source check `array-method`, `array-mutation`, and `array-search`, which forbid the native array methods (`scripts/check/calls.ts`, judged in `scripts/check/arrays.ts`)                                                                                              |
| `preferEffectRecord`        | off      | Owner: the source check `object-helper`, which forbids `Object.entries`, `Object.fromEntries`, `Object.keys`, and `Object.values` (`scripts/check/globals.ts`)                                                                                                                   |
| `preferSchemaTaggedError`   | off      | Not a duplicate. `Data.TaggedError` keeps its form for an error that is not a Schema contract, and the source check `error-class` (`scripts/check/rules.ts`) accepts either class for an expected failure                                                                        |
| `preferBarrelImport`        | off      | Not a duplicate. `base.json` lists no `barrelImportPackages`, so the rule has nothing to check. Authored modules import `effect` by name from its barrel (3,286 files have a one-line named import from `"effect"`), and 146 files import a module path such as `effect/process` |
| `preferNamespaceImport`     | off      | Not a duplicate. `base.json` lists no `namespaceImportPackages`, so the rule has nothing to check. No authored module imports `effect` as a namespace                                                                                                                            |

### Compiler rules that `@effect/tsgo` 0.54 to 0.56 add

`@effect/tsgo` 0.56.0 adds two rules to the 0.53.3 set. `packages/typescript-config/base.json`
decides each one, in the same way in both repositories.

| Rule                       | Decision | Owner, or the reason it stays off                                                                                                                                                                                           |
| -------------------------- | -------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `preferEffectString`       | off      | Stays off. The plugin suggests Effect String APIs for native string calls and notes that their semantics have caveats. No source rule asks for those calls                                                                  |
| `schemaClassObjectLiteral` | error    | Enforced from the start. The plugin warns when an object literal is checked as a Schema class instance without its prototype. The workspace has no such literal, measured by the all-workspace typecheck on 25 October 2026 |

### Compiler rules that `@effect/tsgo` 0.57 to 0.63 add

`@effect/tsgo` 0.63.0 adds five rules to the 0.56.0 set. `packages/typescript-config/base.json`
decides each one, in the same way in both repositories.

| Rule                       | Decision | Owner, or the reason it stays off                                                                                                                                                                                |
| -------------------------- | -------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `flatMapIdentityToFlatten` | error    | Fixed at its source: an `Effect.flatMap` whose callback returns its own parameter, or Effect's `identity`, becomes `Effect.flatten`                                                                              |
| `mapConstToAs`             | error    | Fixed at its source: an `Effect.map` callback that ignores its input and returns a constant becomes `Effect.as`                                                                                                  |
| `failCauseToConstructor`   | error    | Fixed at its source: `Effect.failCause` around one `Cause.fail` or `Cause.die` becomes `Effect.fail` or `Effect.die`                                                                                             |
| `manualMetricTapToTrack`   | error    | Fixed at its source: a tap that only updates a metric becomes `Effect.trackSuccesses`, `trackErrors`, or `trackDefects`                                                                                          |
| `mapMapErrorToMapBoth`     | off      | Stays off, as upstream ships it. Adjacent `Effect.map` and `Effect.mapError` steps read as two separate decisions, and `matchEffectToMapBoth` already rejects the `matchEffect` spelling that `mapBoth` replaces |

### Compiler rules that `@effect/tsgo` 0.64 to 0.67 add

`@effect/tsgo` 0.67.5 adds twelve rules to the 0.63.0 set and patches tsrs, which
replaces the TypeScript package. It deprecates `preferSchemaOverJson`, whose
listing alone fails the typecheck, so `globalJsonInEffect` takes its place.
`packages/typescript-config/base.json` decides each one, in the same way in both
repositories. Sites were measured with every rule set to error on all 20
typecheck targets on 7 November 2026.

| Rule                         | Decision | Owner, or the reason it stays off                                                                                                                                                                       |
| ---------------------------- | -------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `globalJsonInEffect`         | error    | Takes the place of `preferSchemaOverJson`: `JSON.parse` or `JSON.stringify` inside an Effect generator. No site                                                                                         |
| `globalJson`                 | off      | Owner: the source check `json` (`scripts/check/rules.ts`). Its 2 sites are code that Playwright serializes into the browser page, where no import reaches, which the source check keeps by construction |
| `matchBooleanToIsSuccess`    | error    | Fixed at its source: an `Effect.match` that folds to `false` and `true` becomes `Effect.isSuccess` (3 sites)                                                                                            |
| `typeUnionToSchemaUnion`     | error    | Fixed at its source: a type alias over Schema `.Type` types becomes a `Schema.Union` whose type is derived (4 sites)                                                                                    |
| `effectSucceedWithUndefined` | error    | Enforced from the start. No site                                                                                                                                                                        |
| `mapSomeCatchNoSuchElement`  | error    | Enforced from the start. No site                                                                                                                                                                        |
| `matchToResultOrOption`      | error    | Enforced from the start. No site                                                                                                                                                                        |
| `resultMatchToFromResult`    | error    | Enforced from the start. No site                                                                                                                                                                        |
| `suspendFailToFailSync`      | error    | Enforced from the start. No site                                                                                                                                                                        |
| `effectTryWithoutCatch`      | off      | Stays off, as upstream ships it, until a sweep gives each of its 147 `Effect.try` and `Effect.tryPromise` calls a typed `catch` in both repositories, which sets it to error                            |
| `provideMergeAllToArray`     | off      | Stays off, as upstream ships it. `Effect.provide(Layer.mergeAll(...))` and an array of layers build the same layer, and 30 sites name the merged layer on purpose                                       |
| `yieldInCallArgument`        | off      | Stays off, as upstream ships it. Its 4,686 sites are mostly `assert.deepStrictEqual(yield* run(...), expected)` in tests, where a `const` per assertion adds a name and no clarity                      |

### Compiler rules that `@effect/tsgo` 0.68 and 0.69 add

`@effect/tsgo` 0.68.1 patched tsrs 0.24.0-ts7.1.0-beta and added one rule; 0.69.0,
the adopted release, patches tsrs 0.25.0-ts7.1.0-beta and adds one more.
`packages/typescript-config/base.json` decides both, in the same way in both
repositories. Three existing rules, `provideLayerSucceedToProvideService`,
`provideMergeAllToArray` and `timeoutCatchTagToTimeoutOrElse`, now also report
explicitly typed calls, which keeps their decisions above.

| Rule                       | Decision | Owner, or the reason it stays off                                                                                                                                                                                                                                                                                                                                                                |
| -------------------------- | -------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `onExitFailureToOnError`   | error    | Fixed at its source: an `Effect.onExit` callback that acts only on a failure, with `Effect.void` on the other side, becomes `Effect.onError` (3 sites)                                                                                                                                                                                                                                           |
| `missingConcurrencyOption` | off      | Stays off, as upstream ships it. It asks every `Effect.all` and `Effect.forEach` to name its concurrency. About 1,000 of the 1,240 calls here run in order on purpose, most of them writes inside one Convex mutation and steps of a test, where `{ concurrency: 1 }` on each would add a line and say nothing the call does not already mean; the 211 that run side by side already name theirs |

### Compiler rules that `@effect/tsgo` 0.70 to 0.73 add

`@effect/tsgo` 0.73.2, the adopted release, patches tsrs 7.1.0-beta.tsrs3 and
adds five rules since 0.69. `packages/typescript-config/base.json` decides them
in the same way in both repositories. Upstream ships two of them as suggestions,
which fail the typecheck until decided, and three off.

| Rule                                          | Decision | Owner, or the reason it stays off                                                                                                                                                  |
| --------------------------------------------- | -------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `flatMapMapToZipWith`                         | error    | Fixed at its source: an `Effect.flatMap` whose callback only maps an effect that does not read its argument becomes `Effect.zipWith` (2 sites)                                     |
| `flatMapProvideServiceToProvideServiceEffect` | error    | No site                                                                                                                                                                            |
| `forLoopPushToForEach`                        | off      | Owner: the source check `array-mutation`, which forbids the native `push` (`scripts/check/calls.ts`, judged in `scripts/check/arrays.ts`)                                          |
| `promiseAllInEffect`                          | error    | Fixed at its source: a `Promise.all` inside an Effect becomes `Effect.forEach` or `Effect.all` with its concurrency named, so an interrupted fiber stops what it started (8 sites) |
| `promiseRaceInEffect`                         | error    | No site                                                                                                                                                                            |

### Compiler rules that `@effect/tsgo` 0.74 adds

`@effect/tsgo` 0.74.1, the adopted release, patches tsrs 7.1.0-beta.tsrs5, widens `missedPipeableOpportunity` across two-call pipeable chains (excluding React hooks), and adds one rule. `packages/typescript-config/base.json` decides it in the same way in both repositories.

| Rule                          | Decision | Owner, or the reason it stays off                                                                                                    |
| ----------------------------- | -------- | ------------------------------------------------------------------------------------------------------------------------------------ |
| `sqlTaggedRowTypeToSqlSchema` | error    | Enforced from the start: an Effect `sql` tagged template must decode rows through `SqlSchema` rather than an unchecked type argument |

### Compiler rules that `@effect/tsgo` 0.75 and 0.76 add

`@effect/tsgo` 0.76.0, the adopted release, patches tsrs 7.1.0-beta.tsrs9 and
supports TypeScript 7.1.1-rc. 0.75 adds one rule and widens
`missedPipeableOpportunity`, and 0.76 adds no rule. `packages/typescript-config/base.json`
decides the rule in the same way in both repositories.

| Rule                 | Decision | Owner, or the reason it stays off                                                                                                                                                                                                                                |
| -------------------- | -------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `preferEffectNumber` | off      | Stays off, as upstream ships it. It suggests Effect Number APIs for hand-written numeric code (clamp, round, sums and products, steps, comparators, range checks and safe division), where the arithmetic reads directly and no source rule asks for those calls |

`missedPipeableOpportunity` now counts a data-first call and a data-last call as
steps of one chain, so a nested call such as `Schema.optional(Schema.Array(X))`
becomes `X.pipe(Schema.Array, Schema.optional)` and a call argument that already
pipes loses its outer call. The sweep moved every reported site to pipe style
without changing behavior, and the typecheck fails on any new site.

### Compiler rules that `@effect/tsgo` 0.77 adds

`@effect/tsgo` 0.77.1, the adopted release, patches tsrs 7.1.0-rc.3 and adds one
opt-in rule. 0.77 also narrows `flatMapMapToZipWith` to a constant inner effect and
stops `processEnv` from reporting writes to `process.env`.
`packages/typescript-config/base.json` decides the rule in the same way in both
repositories.

| Rule                     | Decision | Owner, or the reason it stays off                                                                                                                                                                                                                                                                     |
| ------------------------ | -------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `noStaticLayerOnService` | off      | Stays off, as upstream ships it. Effect v4's guide (`repos/effect/LLMS.md`) attaches a service's layer as its `static readonly layer`, and the one service that does so, `MathService` (`packages/math/service.ts`), runs only on the server, where a layer that ships with its class costs no bundle |

### Schema error brands

A missing brand lets a structurally equal value pass for a Schema class instance,
so `schemaClassMissingBrand` is an error. Every Schema error class carries
`{ readonly brand: unique symbol }` as its second type argument. The rule judges
every Schema class, so the one Schema tagged class, `SyncDropped` in
`apps/www/src/lib/editor/session.ts`, carries it too. The change that set the rule
to error branded 545 error classes and that tagged class in 284 files.
`Data.TaggedError` is not a Schema class and keeps its form.

`scripts/provenance/schema.ts`, the one Schema class file shared with Aksara,
carries the brand here first. Aksara copies it, sets the rule to error, and moves
its native pin to that change's commit in one change of its own, because its
`bun run native` compares both the shared file and the rule severity with the
pinned commit of this repository.

### Source rules for raw TypeScript forms

| Rule          | Reports                                                                                                                                                                                                                                         | Never reports, by construction                                                                                                                                                                              |
| ------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `switch`      | every `switch` statement                                                                                                                                                                                                                        | nothing                                                                                                                                                                                                     |
| `tag-chain`   | the first `if` of a chain over one subject's `_tag`: an `if` that compares `x._tag` with a variant (also negated, or as a `\|\|` of such comparisons) whose `else` or next statement in the same list is an `if` over the same subject's `_tag` | one `if` over a tag; an `if` over another subject or property; a tag compared with something other than a string; a comparison joined with `&&`                                                             |
| `assertion`   | `x as T`, `<T>x`, `x!`                                                                                                                                                                                                                          | `as const`; `satisfies`; definite assignment (`let x!: T`); import and export aliases; framework configuration                                                                                              |
| `throw`       | a raw `throw` in product code                                                                                                                                                                                                                   | tests; framework configuration; React modules, where a hook throws for its error boundary; a `ConvexError` thrown in a Convex handler, as set out below; a throw inside a browser page function             |
| `raw-error`   | a `throw` in a React module that builds a platform error (`new Error(...)`, `Error(...)`, or `TypeError`, `RangeError` and the other global error constructors)                                                                                 | tests; framework configuration; the registry's component sets in `packages/design-system/components/ui` and `evilcharts`; a local binding of the constructor's name; a throw inside a browser page function |
| `new-promise` | `new Promise(...)` and `Promise.withResolvers()` on the global `Promise`, also through a global object such as `globalThis.Promise`                                                                                                             | tests; framework configuration; a browser page function; a local class or binding named `Promise`                                                                                                           |

`switch` reports a `switch (typeof x)` once, as a switch, not also as a
`typeof-object` comparison.

`tag-chain` is the `switch` rule for `if`: both pick a branch by the value's
variant, which `Match.tag`, `Match.tags` or `Match.tagsExhaustive` names, and
an exhaustive match also fails to compile when a variant is added. A chain is
reported once, at its first `if` (`scripts/check/dispatch.ts`). On 9 November
71 `if` statements compared a `_tag`, and 8 of them started a chain; each now
matches.

`satisfies` is not an assertion: it checks a value and does not change its
type. Of 781 uses measured, 491 check against a Schema-derived type, 104
against a library type, 62 against a key or primitive type, 30 against a type
derived from a value, and 94 against a local type. A local type that is an
inline object type belongs to the shape rules, not to this one.

Scopes name the modules a rule inspects:

| Scope     | Modules inspected                                                             |
| --------- | ----------------------------------------------------------------------------- |
| `every`   | every authored module                                                         |
| `code`    | every module except framework configuration                                   |
| `logic`   | every module except framework configuration and React modules; tests included |
| `domain`  | the Confect and script folders, tests excluded                                |
| `product` | every module except framework configuration, React modules, and tests         |
| `source`  | every module except framework configuration and tests; React modules included |
| `react`   | the React modules of `source`, except the registry's component sets           |

A React module may throw during render, because React gives a render no other
channel to its error boundary, but what it throws is a tagged error that names
the failure. The 181 platform errors measured on 9 November were nearly all
context guards, a part read outside the provider of its context, so the design
system owns one hook for them: `useRequired(Context, part)` in
`packages/design-system/hooks/required.ts` reads the context and throws
`OutsideProvider` with the part's name when the context holds its default,
`null` or `undefined`. A context whose provider may share `null` keeps its own
marker and throws `OutsideProvider` itself. `raw-error` and `throw` never
report the same statement: one inspects React modules and the other the rest
(`scripts/check/errors.ts` and `scripts/check/failure.ts`).

### Constructions the engine recognizes

A React module is a `.tsx` file, a module that loads `react` or `react-dom` at
run time, a module that starts with `"use client"` as its first statement, or a
module that exports a hook: an exported name that starts with `use` followed by a
capital letter or a digit. Only a component may call a hook, and a hook throws a
failed query during render so that the nearest error boundary receives it, the
one channel React offers, so the module that holds a hook is React code.

A test file is named `*.test.ts`, `*.test.tsx`, or `test.<name>.ts`, such as
`test.setup.ts` or `test.helpers.ts`, which only tests load. Any other module
that supports tests, such as `apps/www/src/test/published/page.ts`, is product code.

A framework configuration file is named `*.config.ts`, `.mts`, `.cts`, or
`.tsx`, imports the Vitest configuration API, or has a default export
that `satisfies` a `...Config` type which a package imports, such as Convex's
`AuthConfig`. A configuration file that a product module imports is still
configuration. Of 29 configuration files measured, one is imported by product
code: `packages/backend/confect/auth.ts`, which Convex evaluates as its auth
configuration and which imports the audience of the agent tokens from
`confect/auth/grant/audience.ts`.

A `throw` of `ConvexError` in a Convex handler is exempt only when all of these
hold:

- The throw sits directly in the handler. Its nearest enclosing function is the
  handler, so a callback that the handler contains is a function of its own.
- The handler is the `handler` option of a call to a Convex builder: `query`,
  `mutation`, `action`, or an internal form. The module imports that builder,
  under any local name, from a module whose specifier ends with
  `/_generated/server`. A builder from another module, such as Confect's
  `@repo/backend/confect/functions`, does not count.
- The error class is `ConvexError`, imported from `convex/values` under any local
  name.

The compiler resolves the builder and the error class. A local binding with
either name makes the throw an ordinary throw. Parentheses, an assertion, or
`satisfies` around the options object or around a page function do not change
what the engine reads.

A browser page function is a function that Playwright serializes into the page.
It is a function written inline in `evaluate`, `addInitScript`, or a sibling
call of a Playwright module, or a top-level function or variable that a
Playwright module passes to such a call by name. A callback inside such a
function is in the page too, and a nested function with the same name is
ordinary code. The page keeps its platform globals, native syntax, shapes, and
throws, but `switch` statements and assertions are still reported there.

### Node modules that Effect and the platform replace

`node-module` reports every load of nine Node modules, with or without the
`node:` prefix and with any subpath such as `fs/promises`, also through
`require`, `createRequire`, a dynamic import, and `process.getBuiltinModule`.
A module counts by its name, so `fs-extra`, `crypto-js`, and `./fs` stay.

| Node module                   | Replacement                                                                                                                                                                             |
| ----------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `fs`, `path`, `child_process` | `FileSystem`, `Path`, and `ChildProcess` from `effect`, provided by `NodeServices.layer`                                                                                                |
| `crypto`                      | the `effect/crypto` services (`SecureRandom`, `Digest`, `Mac`, `Signature`, `KeyFormat`, `Aead`) or Web Crypto (`crypto.subtle`) for random bytes, digests, HMACs, signatures, and keys |
| `buffer`                      | `Uint8Array`, `TextEncoder`, and `effect/encoding`                                                                                                                                      |
| `util`                        | `ConfigProvider.fromDotEnvContents` for the one function Nakafa used, `parseEnv`                                                                                                        |
| `os`                          | `navigator.hardwareConcurrency` for the core count, and `FileSystem.makeTempDirectoryScoped` for a temporary folder                                                                     |
| `net`                         | `NodeSocketServer` from `@effect/platform-node`                                                                                                                                         |
| `http`                        | `NodeHttpServer` from `@effect/platform-node`                                                                                                                                           |

The other Node modules that authored code loads (`url`, `module`, `dns`) are
not judged yet. The rule has three constructions, each a module of one exact
shape. Each judges every read of the name it keeps, not only its calls: a call,
an alias, a handover to another function, and an export of the binding all read
it. The import itself, a name in a re-export from another module, and a member
of that name on another object, such as `factory.sign`, are no read. A read
that is no call the shape allows, such as `const run = spawn`, keeps no import.

### A detached process service

The import of `spawn` from `node:child_process` stays in a detached process
service. All of these hold:

- The module imports `Context` and `Layer` from `effect`, declares a top-level
  class that extends `Context.Service<Self, Shape>()("Id")`, and builds that
  class's layer with `Layer.succeed`, `Layer.effect`, or `Layer.sync`.
- The import declaration binds `spawn` under that name, and nothing else at run
  time.
- Every read of `spawn` is a call, the module has at least one, and the last
  argument of every call is an object literal with `detached: true`: each child
  leads a process group of its own.

Effect's spawner owns termination (4.0.5, `packages/platform/node-shared/src/NodeChildProcessSpawner.ts`,
lines 563 to 600). When the scope closes it signals the child's process group,
also after the child ended by itself with code zero, as long as the handle is
referenced, the platform is not Windows, and the child was not started with
`detached: false`. When the child exits with another code it signals the group
at once. `unref` turns the signals at scope close off, but it also removes the
child from the event loop, so the parent no longer stays alive for it. No
option leaves termination to the caller. So a service cannot both never signal
a group whose leader already ended and keep the parent alive while it waits. It
starts its child with Node's API behind its own seam. nakafa.com has no such
module. Aksara's CLI has one, and aksara #421 pins its lifetime properties with
tests.

Every other load of the process module is still reported in such a module, and
so are the file and path modules. A child that is not detached has no group to
own, so Effect's `ChildProcess` starts it. When the spawner offers a way to own
termination, the construction goes away.

### A platform HTTP server

The import of `createServer` from `node:http` stays in a module that serves
with Effect's HTTP server for Node. `NodeHttpServer.make`, `layerServer`,
`layer`, and `layerConfig` each take `evaluate: LazyArg<Http.Server>` as their
first argument (4.0.5, `packages/platform/node/src/NodeHttpServer.ts`, lines 102,
450, 479, and 500), and `layerTest` builds the server with `Http.createServer`
on port 0 (line 537), so
it cannot serve on a port that was picked earlier. No layer builds the server
without Node's constructor. All of these hold:

- The import declaration binds `createServer` under that name, and nothing else
  at run time.
- The module imports `NodeHttpServer` from `@effect/platform-node`.
- Every read of `createServer` is the first argument of a call of
  `NodeHttpServer.make`, `layerServer`, `layer`, or `layerConfig`, and the
  module has at least one. A member of that name on another object is no read.

nakafa.com has two such modules: the analytics stand-in that acceptance serves
on a saved port, and the test server of the CLI package. A free port that only
has to be held or probed needs no server and uses `NodeSocketServer`. When a
platform layer builds the server itself, the construction goes away.

### A synchronous Ed25519 signer

The imports of `generateKeyPairSync` and `sign` from `node:crypto` stay in a
fixture that signs with Ed25519 as its module loads. Effect's `Signature`
signs only as an Effect on Web Crypto (4.1.0, `packages/effect/src/crypto/Signature.ts`),
and `crypto.subtle.sign` returns a Promise. The technical signed artifacts,
releases, and bundles of the backend tests come from
`packages/backend/test/content/proof.ts`: 77 calls in 40 modules, 15 of them
declared at the top level of a module, so signing them asynchronously would
change every one of those modules. All of these hold:

- The import declaration binds `generateKeyPairSync` and `sign`, under any local
  names, and nothing else at run time.
- Every read of the first is a call that makes an `ed25519` key pair, and every
  read of the second is a call that passes `null` as its digest, which is how
  Node signs with Ed25519.
- The module makes at least one such call.

Hashes, HMACs, random bytes, and every other key type are still reported, so
they go to the `effect/crypto` services and Web Crypto. Two modules use the construction:
`proof.ts` and `confect/contentRelease/ingress/stage.test.ts`. When the signed
fixtures become Effects, the construction goes away.

### Promise syntax

`async` and `await` are a rule only in the domain folders. Most of that code
sits where a framework owns the Promise: route loaders and server functions, React
transitions, Playwright tests, `convex-test` callbacks, and Vitest mocks.

A Confect workflow handler keeps its native promise syntax, because the workflow
engine owns when its steps start.

`new Promise(...)` and `Promise.withResolvers()` are judged everywhere except
tests and framework configuration, by `new-promise`. The rule counts only while
`Promise` is the global binding, read by name or through a global object.

### Rules that follow components across modules

Two of the owner's rules of 13 November 2026 hold for what a page renders, and a
page composes its table and its header from components of other modules. So
these two checks read the component graph of the judged modules
(`scripts/check/components.ts`): the components each module declares, and the
component an element's tag names, the module's own or one it imports by name,
also through `lazy(() => import(...))`. A specifier resolves by the app's `@/`
alias, the `@repo/` packages and relative paths; a package outside the
repository names no component. A check reads the graph again until what it
learns stops changing.

**A table is the whole body of its page or pane** (`scripts/check/tables.ts`).
A `DataTable` stands in `ListCard`, which `PageList` and `PaneFill` draw, so a
table never stands in a form, a section or a dialog of its own. A component
holds a card when it places its `children` inside one, such as
`SettingsTablePage`, also as one branch of a condition or of `&&`, `||` and
`??`. A component that draws a table outside a card passes the
table to whatever renders it, and the check reports the table at the component
no element renders, such as a route's page, where the chain starts.

**A header shows two pills and one group** (`scripts/check/actions.ts`). The
owner's rule of 13 November 2026: a page header shows at most two standalone
pill buttons, and its secondary icon actions, such as More or the outline
toggle, stand in one `ButtonGroup`. The row is `PageActions` of the page frame
(`shared/page/header.tsx`). A control that writes only icon sizes, as
`size="icon"`, on itself, on the element its `render` draws, or in
`buttonVariants`, is an icon button, and so is a component whose root writes
only icon sizes; any other control is a pill, a component that draws one
included. A `ButtonGroup` is one group, whatever it holds, and so is a
component that returns one at its root. A search field, the value a header
takes in its `search` prop, and a dialog, a sheet or a popup that a control
opens, are not actions. A component that places a prop in the row as it is,
such as `SchoolHeader`'s `children` or BreadcrumbHeader's `value.action`, is a
header, and each usage counts what it writes there with what the header draws
itself. A row shows at most two pills, and its icon buttons and groups standing
apart number one at most. A header that crowds its own row is reported there,
not again at each usage, and a header that draws itself in its row stops after
twelve readings.

### Data shapes written inline

`data-type` also reports an object type written inline where a data shape is
declared: in the type of a variable, in a return type, in the target of a type
predicate, in the target of `satisfies`, and inside the named arguments of a
parameter (an array element, a record value, a union member, a nested member).

The object type that IS a parameter's type is not reported. It names the
arguments of the function, as React props name the inputs of a component, so it
is no data shape. This also holds when an intersection joins it to another
type and inside `Partial`, `Readonly`, or `Required`. Two pilot sweeps measured
the other reading: for about 108 such places they added 65 Schema constants and
43 run-time imports that only gave a type, and one rebuilt a Convex document
schema that Confect already provides. Of 528 inline object types measured, 94
were data shapes.

An inline object type is not reported, by construction, when:

- one of its members holds a value that no Schema describes as data: a
  function, a React or MDX value, an AI SDK message part, an Effect runtime
  handle, a platform object such as `Request` or `Promise`, a three.js object,
  or a syntax-tree node of ESTree or TypeScript;
- an intersection joins it to such a value, as in `ResponseInit & { url?: string }`;
- one of its members names a type parameter in scope. The caller chooses that
  type, so no single `typeof X.Type` names the shape, as for a generic
  interface;
- it is the selector of `Extract` or `Exclude`;
- it is the props of a React component, a type argument of a call, or the
  constraint of a type parameter.

The fix has an order. First remove an annotation that only restates what the
value already says (`as const` keeps a literal type). Then derive from the
owner that exists: a Schema's `.Type`, `Parameters` or `ReturnType` of the
function that consumes or produces the value, `FunctionArgs` of a Convex
reference, a type that the router generates. A new Schema is for a real contract:
an exported shape, a shape that two places use, or the row type of an authored
table. A browser module never gains a run-time import only to name a type.

### Charts keep a maximum height

The owner's rule of 13 November 2026: a chart has a maximum height. A chart
keeps its aspect as it widens, so a square chart on a wide screen grows taller
than the window and its axis leaves the screen. The container that every
EvilCharts chart draws in caps its own height, so `scripts/check/charts.ts`
judges two places: in `evilcharts/ui/chart.tsx`, the root of `ChartContainer`
(`data-slot="chart"`) keeps a `max-h-` class; elsewhere, an `Evil*Chart` or a
`ChartContainer` may lower the cap to a smaller step of the scale, such as
`max-h-80`, and never writes `max-h-none`, a step above 96, or a value of its
own, after any variant. `ChartContainer` hands its `maxHeight` prop to a
`div`, which does not read it, so the cap is a class.

### Sealed message readers

`sealed` reports each read of stored Nina messages and files that a module
makes outside the sealed module, which owns the form and every read of those
rows (ADR 0024). It judges every authored module except a test (`TEST_PATTERN`),
a helper under `packages/backend/test/` (which reads the stored form on
purpose), and the sealed module itself: `confect/nina/sealed.ts` and the
`confect/nina/sealed/` folder. The scope is the whole repository, so a read
added in any module is reported. A type-only specifier or declaration reads
nothing. Two constructions break it:

- a load of `@convex-dev/agent` that reaches a reader. A named import, a
  re-export, or an `export *` of `listMessages`, `listUIMessages`,
  `docsToModelMessages`, or `getFile` breaks it under any local name. A
  namespace import or `export * as` of the package breaks it whichever member
  it reads, because its namespace object reaches every reader under any member
  name, and Biome already rejects a namespace import in authored code. A dynamic
  `import()` of the package breaks it for the same reason. Named imports of the
  package's other exports, such as `toUIMessages`, are not judged;
- a read of the Agent component's messages that returns sealed rows as they
  are: `messages.listMessagesByThreadId` or `messages.getMessagesByIds` through a
  receiver named `messages`, as in `components.nina.messages.getMessagesByIds`.
  It also breaks it when the read is taken by destructuring, as in
  `const { getMessagesByIds } = messages`, by an element, as in
  `components.nina.messages["listMessagesByThreadId"]` or a computed key of
  `components.nina.messages`, or by taking the messages object itself, as in
  `const reads = components.nina.messages`, or by destructuring the handle, as
  in `const { messages } = components.nina`. The rule reads syntax, not types,
  so a messages object that reaches a name through a call or a nested pattern is
  not followed.

The rule names its fix: read through the sealed module's thread, message, file,
and model reads, which open each row for its owner. It does not judge a command
string, such as the `messages:listMessagesByThreadId` that the CLI gate sends to
`convex run`: that gate reads only plain fields, which ADR 0024 records.

### Overlays scroll downwards only

The owner's rule of 13 November 2026: a dialog, a sheet or a drawer never scrolls
sideways. A phone shows an overlay at the screen's width, and a poll sheet that
scrolled sideways shifted every field and clipped its label. The cause was the
design system's own bodies: `SheetPanel`, `DialogPanel` and `DrawerPanel` wrap
what they hold in a `ScrollArea`, whose `axis` is `"both"` unless it says
otherwise.

`scripts/check/scroll.ts` judges two places. In the three overlay modules of the
design system (`ui/dialog.tsx`, `ui/drawer.tsx`, `ui/sheet.tsx`), every
`ScrollArea` keeps its default vertical axis. In application code, inside the element of
an overlay (`ResponsiveDialog`, `DialogContent`, `AlertDialogContent`,
`SheetContent`, `DrawerContent`) in the same module, the check refuses a
`ScrollArea` with `axis="both"`, a `ScrollBar` with `orientation="horizontal"`,
and an `overflow-auto` or `overflow-x-auto` class or its `scroll` form, after
any variant. A vertical axis clips what is too wide, so the fix also lets the
content wrap, truncate or stack. The check reads one module: a component that
an overlay renders from another module is judged by the overlay modules' own
axis, which holds whatever it renders. A table's own scroll, inside the card it
stands in, is not judged here.

### Module size

One organization-wide rule governs every repository that runs this source check
(`nakafa.com`, `aksara`, `studio`, and any other consumer): a hand-written
module has at most 500 non-JSDoc lines, tests included. The check masks parsed
`JSDoc` AST ranges (`tsrs/ast` `isJSDoc`) while preserving line breaks, so lines
occupied only by JSDoc do not count toward the limit and documentation is never
penalized; lines with code beside inline JSDoc, regular comments, and blank
lines outside JSDoc still count. Two constructions are exempt: a module that a
tool generated (`isGenerated`), and an authored try-out question data module
(`item.ts` or `calibration.ts` under `packages/corpus/question-bank/tryout/`)
with no runtime imports, whose parser forbids splitting across files. Because
`scripts/check/tests.ts` runs `inspectModuleSize` unconditionally for both the
owner and every consumer repository, the limit stays active wherever
`bun run native` runs.

### Empty states show Nina

The owner's rule of 13 November 2026: every empty state is the one `EmptyState`
with a mascot fit for its place, never text alone. `scripts/check/empty.ts`
judges three constructions in application code outside
`apps/www/src/components/state/`, the folder that owns the state:

- An `EmptyState` element takes a `scene` that draws `EmptyNina`,
  `DeferredEmptyNina`, which loads her apart and keeps her place, or
  `DeferredFigure`, a whole page's figure that loads apart. A scene written as a
  value, such as a prop, is its owner's to judge.
- No module imports `@repo/design-system/components/ui/empty`, whose parts only
  the state folder composes.
- A component named as an empty state, such as `FeedEmpty`, draws
  `EmptyState`. The name is the construction a syntax rule can see: a bespoke
  sentence under another name is review's to find.

### Modules named index

A module named `index`, after its role suffixes, names no capability, and a
folder import resolves to it as if it were the folder's barrel, so the names
check reports it with the domain word that replaces it
(`scripts/check/names.ts`). Three owners keep the name: an app's route files
and public assets, whose paths are their URLs; generated output; and a module
in the folder of an entry that a workspace manifest names `index` through
`main` or an `exports` target, such as `packages/site/index.ts`, which is its
manifest's `exports["."]`. A subpath pattern such as `"./*": "./*.ts"` names no
one module, so it keeps no `index`. The registry's component sets, content
slugs and the backend's function folders are judged too: none holds an
`index`, and a new one would read as a barrel there as well. Of the five
`index` modules on 9 November, none was a re-export barrel; the four outside
`packages/site` took a domain word (`providers/system`, `code/block`,
`comments/section`, `auth/action`).

### Visual cards name what they show

The owner's rule of 13 November 2026: a visual card has a title and a
description, so a reader knows what a visual shows before reading it.
`VisualCardHeader` draws nothing without a `title`, so the rule lives in the
source: `scripts/check/visuals.ts` requires that every `VisualCard` holds a
`VisualCardHeader` in its own module, and that every header writes both
`title` and `description`. A frame component whose card places its caller's
`children`, such as the unit circle's, takes the header from each caller: every
usage of the frame in its module writes a `VisualCardHeader` among the children
it hands over, and a frame that no usage in its module writes one for is
reported at its card.

The owner's rule of 29 November 2026 closes the card the same way: every
`VisualCard` ends in exactly one footer band, `VisualCardFooter` with
structured `VisualCardFacts` or `VisualCardTable`, on every path it renders.
`inspectVisualFooters` in the same check follows the component graph across
modules: a band counts when the card writes it, when a component the card
draws returns it from every return, or when both branches of a conditional
render one. A band behind `&&`, a branch that renders `null`, or a component
that may return `null` leaves a path without a footer and is reported at the
card; a frame that places its caller's `children` is judged at each usage, and
at its card when no judged module uses it. When it landed, eleven cards could
render without a footer. MathVisual's footer shows its authored readouts, or
else its key (`sceneKey`): each rich label beside what its object reads as on
the axes, written as text so the lesson loads no KaTeX for it, and each axis's
interval for a scene that labels nothing it can read.

### Dictionary keys named twice

A dictionary JSON file under `packages/internationalization/dictionaries`,
standalone dictionaries included, names each key once in each object. A JSON
reader keeps only the last copy of a repeated key, so a merge that adds the same
object twice drops the first copy with no error. The check parses each file with
the native compiler, wrapped in parentheses so that its lines keep their
numbers, and reports each extra copy with its line and key path
(`scripts/check/dictionary.ts`).

The same check owns the one-sentence rule, once: a card description, card
footer, dialog description, failure message or answer that
`scripts/check/sentences.ts` lists is one sentence that ends with a period, a
question mark or an exclamation mark, and what an empty list says (a key that
ends in `empty`) holds no second sentence. One detector judges both, ignoring
the inside of an ICU argument and of math, and a listed key that no dictionary
holds is reported, so the list cannot keep a message that is gone. The unit
test in `packages/internationalization` that held a second copy of the rule
was removed.

### Exports that nothing names

An exported name is the interface of its module, so the check reports each one
that no other module reads: it loses `export`, and Biome then reports the
declaration when its own module does not use it either. An authored module
reads a name when it holds the name in code and loads the declaring module by a
module specifier (an import, an export from, an `import()`, a `require`, an
`import()` type, or the path of a `vi` mock), or when it forwards that module
with `export *`; a specifier names a module by its file name, which is exact
while no exports map renames a path, and a comment is never a read. A module
that a runtime `import()` loads is read through its namespace object, which
names nothing in the reader, so every module with that file name counts its
names by word alone, and a computed `import()` path does so for every module.
Generated and declaration files, JavaScript, the agent skill scripts, and the
modules at the repository root count by word, since no rule parses them. The
sweep that followed removed 52 names: the `export` keyword of 44 and 8
declarations that nothing used.

A name that only tests read is interface for the tests alone. The check
reports it when its own module never uses it either: no product path runs it,
so the tests alone keep it alive. The fix deletes it with the tests that hold
it, or moves it into the test or the fixture that needs it. A name that its own
module uses, such as a limit or a typed error that a test observes, stays an
export the tests may read. Tests here are the unit tests (`*.test.ts` and the
`test.<name>.ts` modules that only tests load), the browser specs
(`*.browser.ts`), and the modules of a `test`, `e2e` or `checks` folder, which
hold what tests share; a name that such a module declares is not judged this
way. The sweep that introduced the rule removed 46 such names and the modules
and fixtures that only they kept alive, among them the material preview
artifact executor, which ADR 0038 retired, and the runtime article and material readers
that static prerendering replaced. It also moved the CLI publish workflow's
validator into the GitHub Action policy that `inspectGithubActionPolicy` runs,
so a product path reads it.

The check does not judge a module whose exports are read by name from outside
the repository's imports: the TanStack Start route files and entry modules of an
app, a generated module, and a workspace that is published as a
package. It also leaves `packages/design-system/components/ui` and
`packages/design-system/components/evilcharts`, which keep every part that
their registries, shadcn and EvilCharts, ship. A default export has no name to
import and is not judged.

Where a compiler configuration turns `declaration` on, the compiler needs an
exported name wherever an exported signature reaches it, also by inference
through another module, and no syntax rule can see that. So the check does not
judge the modules below such a configuration, and it judges none when a shared
or root configuration turns the option on. There the typecheck decides.

### No list shows one icon on every option

The owner's rule of 13 November 2026: a list whose options all share one icon
tells them apart by nothing, as the language menus did with one translate icon
for every language. The options are `DropdownMenuItem`, its radio, checkbox and
sub-trigger kin, `SelectItem` and `PickerItem`. `scripts/check/options.ts`
refuses an option drawn in a `map` whose `icon` reads none of the names the
callback binds, its parameters and the variables it declares, and two or more
options written side by side under one element that all name the same icon. A
list of values whose trigger already shows their kind's icon marks its options
`plain`, which show no icon, so the check reads nothing there.

### Class strings kept in a constant

The editor's Tailwind language server completes, sorts, and checks a class
string only inside the JSX attributes and the calls that the editor settings list
as `classAttributes` and `classFunctions`. A class string kept anywhere else, such
as a `STREAMED` constant that two variants share, gets none of it. So the check
reports a variable that keeps class strings and is read in a class position.

A class position is the value of a listed attribute and every argument of a call
to a listed function, with what is nested in it: a branch, `||`, `??`, `+`, the
right side of `&&`, a template span, an array element, a spread, and an object
key, value, or shorthand name. A key counts when it is computed or written as a
string, because the language server reads a quoted class of a `clsx` map in
place and cannot read it behind a name; a bare key is no string, and the
language server does not read it in place either. So the base, `variants`,
`compoundVariants`, and `defaultVariants` of `cva` are class positions.

A call that is not a listed function, such as `Record.get(STYLES, size)` or
`CLASSES.join(" ")`, holds the names it reads: its receiver and its arguments. An
object passed to such a call is its options, as in `buttonVariants({ variant })`,
so only a listed function reads an object as a map. `scripts/check/editor.ts`
owns the two lists, and its test fails when they differ from the lists in
`.zed/settings.json`, so the check and the editor cannot drift.
`.vscode/settings.json` declares no Tailwind list, and an editor that gains one
belongs in that test.

A name read in a class position, or each name that a member such as
`STYLES.card` and `STYLES[size]` starts from, is reported at its declaration,
once, when the compiler resolves it in the same module to a `const`, `let`, or
`var` whose value is a string, a template, a concatenation, a condition between
strings, or an array or object that holds them. A shorthand member such as
`{ root }` names the variable `root`, and a name that a pattern takes out of a
variable, such as `sm` in `const { sm } = SIZES`, is judged by the value of that
variable and by the default the pattern writes for it, such as `"flex"` in
`const { item = "flex" } = options`. A later assignment to a variable, with `=`,
`+=`, `||=`, `??=`, or `&&=`, is one more value of it, as `"bg-primary"` in
`let tone = cn("a"); tone = "bg-primary";`. The variable can be the whole left
side, a name in a destructuring pattern, which takes the whole value on the
right, or the name a member starts from, as `STYLES` in `STYLES.card = "flex"`,
because a read of `STYLES.card` reads `STYLES`. An assignment counts only when
the compiler resolves its name to that variable, so a variable of the same name
in another scope does not take it. A loop head is no assignment: `row` in
`for (const row of ROWS)` takes nothing from `ROWS`. The check follows the names
that such a value reads, so a constant built from other constants is reported
down to its strings.

The check never reports:

- a literal written in the class position;
- the result of a call, such as `const button = cva(...)`, `const classes = cn(...)`, or `const className = buttonVariants({ variant: "outline" })`;
- a parameter or a component prop, destructured or not;
- a name imported from another module;
- a string that never reaches a class position, such as an id or a label.

The position decides, never the text: a string that does reach a class position
is read as a class, and no pattern guesses which strings look like classes. A call
is judged by the names it reads and never by the text it holds, because only the
callee knows whether a string argument is a class, a variant, or a key, and
`buttonVariants({ variant: "outline" })` and `Arr.join(["flex", "gap-2"], " ")`
look alike to syntax. So a constant that a call builds from class text, such as
`const ROW = Arr.join(["flex", "gap-2"], " ")`, is not seen, while an array
constant that a call joins in the class position, as in
`className={Arr.join(ROW, " ")}`, is. A name that a call takes in a class
position and that holds a string which is no class, such as `getSize(SIZE)` with
`const SIZE = "sm"`, is reported as well: write that string in the call. Tests,
framework configuration, and generated modules are not judged.

The fix has an order. Write the classes inside `cva(...)`: a lookup object keyed
by a variant becomes a `cva` variant that is called with the key, and classes
that several variants share become one `compoundVariants` entry. Otherwise write
them inside `cn(...)` or in the `className` itself. When several elements share
the same classes, give them a small component that owns them.

The check resolves a name inside its own module, with the in-memory project that
every syntax rule shares. It does not follow an import, because that needs the
types of the repository's projects, which only the typed array pass opens.
Measured on main 63e4561e81, the judged modules read 406 names in class
positions and 5 of them are imports: three `fonts`, which is a `cn(...)` result,
the `className` of a font loader, and the `variable` of the Geist font. None is a
string constant, so no violation hides behind an import today. The first run
found 6 variables, 1 in `apps/www` and 5 in `packages/design-system`. Reading
calls, shorthand members, string keys, and destructured names raised neither
count and found no further variable.

### Nina does one thing in one place

The owner's rule of 14 November 2026: Nina is never redundant. Every place that
shows her doing something gives her the act that fits what she does on that
page, and no act appears in two places. `scripts/check/poses.ts` reads every
`.tsx` module outside the registry's component sets and collects the acts it
draws her with:

- The `act` of `Nina` and of every component named for her, such as
  `EmptyNina` or the try-out demo's `TryoutDemoNina`: each literal it writes,
  on both sides of a choice too.
- For an `act` read from a table that the module declares at its top, such as
  the acts of a service by its state, every literal of that table.
- The `act` of a table of scenes, such as the figure of a page that broke.

An act that two modules draw is reported at each of them, with the others
named. One module may draw one act for several states of its own place. A
component that only hands its `act` prop on names no act, since the module
that writes the literal does, and `NinaToy` stands in for a section's own
Nina, so it is that Nina and no second place. The module is the unit a syntax
rule can see: two places written in one module are review's to find.

### Store selectors that answer a new value

A Zustand selector that answers a new array or object on every read makes
`useSyncExternalStore` see a change on every render, so React renders again
without end. The comments composer crashed this way on 9 November: its hook
passed the caller's selector to `useStore` bare, and a helper three modules away
answered `() => []` for an empty tray. `scripts/check/selectors.ts`
(`store-selector`) rejects an inline selector at a `useStore` call that builds
an object, an array, a `new` value or a lazy empty fallback: it is wrapped in
`useShallow`, or answers a module-level constant. Measured on main 6f9aeb340a,
no selector did.

A hook that hands its caller's selector to `useStore` is not wrapped. A first
version wrapped all 31 such hooks, and the free-runner proof of 13 November
showed the cost: `useShallow` compares an object by its own keys, and an
element, a date or a file has none, so it called two different elements equal.
The panes store then kept handing out the detached `aside` of the previous page
after a remount. A helper in another module that builds a value for a selector,
as the comments tray did, is therefore left to review and to the browser proof.

### Route roots without an ownership rule

`isApplicationRoutePath` in `apps/www/src/lib/ownership/route.ts` decides which
paths below an application root are pages before the router streams, and a
path it refuses answers a hard 404. Its rules were a hand list, so the island
visit (`/island/{username}`) answered 404 until a rule was added by hand. The
rules are now one record whose keys are typed from the generated route tree's
full paths, less the index, the root splat and the public surfaces, so a route
root without a rule, or a rule for a root no route serves, fails the `www`
typecheck. `route.test.ts` reads the route files below the locale, writes each
route as the browser shows it, and requires every one to be accepted; on main
6f9aeb340a it refused 9 addresses, `agent`, `articles` and `quran` among them.

## Consequences

- `packages/typescript-config/base.json` lists every rule the installed plugin
  defines, as `error`, or as `off` for a rule in the tables above. It holds the
  only `plugins` array of the repository: a `plugins` array replaces the one it
  extends, so a second array would have to repeat the whole block. Every other
  configuration inherits it.
- The source check reads the plugin's own rule list and rejects a rule that has
  no decision, a name the plugin no longer defines, any other severity, and a
  second `plugins` array anywhere. So a plugin upgrade that adds a rule fails
  the check until the rule is decided.
- This repository owns the rule decisions for every repository that runs its
  source check. When the check judges another repository, it reads the block of
  the repository that holds the check, at the commit the other repository
  pins, and reports each rule the other block does not list or lists with
  another severity. So Aksara cannot keep a shorter or a different block: its
  source check, run locally, fails until the two are equal.
- A new place that a framework forces is added to the source check as a
  construction, with a test for the reported and the unreported form.
- Keep `new X({...})` for Schema error classes.
- A file under a `_generated` folder and a file whose header says a tool
  generated it are not judged. Review rejects a hand-written file that claims
  either.

## Shared Facts With Another Repository

The owner of this check shares three facts with every repository that runs it.
The check compares each one, so a drifted copy fails the check.

- The rule block: the Effect block of `packages/typescript-config/base.json`.
- The shared files, listed in `SHARED_FILES` in `scripts/check/shared.ts`:
  `scripts/osv` and the three verifier files in `scripts/provenance/`. A
  repository that holds one keeps the owner's exact text.
- The Effect cohort pins: each `effect`, `tsrs`, or `@effect/*` name that
  both repositories pin, in the root manifest or the default catalog. Both must
  use one version.

A change starts in the owner. Change the owner's rule, file, or pin first. Then
copy the file or move the pin in the other repository, and run its check.

Each repository keeps its own choices: the versions of other tools (Biome,
Turborepo, esbuild, Bun), its action pins and their review lists, its advisory
exceptions in `osv.toml`, its entry points, its tests, and the service class in
`scripts/provenance/service.ts`. The Effect deterministic-key rule puts the
package name in that class's key, so no two repositories can share its text.

### Shared versus owner policy seam

`scripts/check/tests.ts` splits its checks at `isOwner` (whether `root`
resolves to `owner`), so consumer repositories run the organization-wide rules
without paying for or coupling to `nakafa.com` web checks.

- **Shared across every repository (`isOwner` true or false):** test ownership
  and layout (colocated `.ts` module, no `.test.tsx`, no `__test__` or
  `__tests__`, TypeScript-only authored modules, and `@effect/vitest` runners),
  Effect-native source rules (`effectFindings`), typed array rules
  (`arrayFindings`), module size (`inspectModuleSize`, 500 non-JSDoc lines),
  export reachability (`inspectExports`), class constants (`classFindings`),
  merge conflict markers (`inspectMarkers`), public raster media files
  (`inspectMediaFiles`), compiler configuration parity
  (`inspectCompilerConfigs`), shared file parity (`inspectSharedFiles`), and
  Effect cohort pins (`inspectCohortPins`).
- **Owner only (`isOwner` true, `nakafa.com` itself):** the per-module and
  cross-module React, UI, design-system, lab, and catalogue AST passes, root
  `:has()` stylesheet checks (`inspectStylesheet`), backend AI SDK reach
  (`inspectSdkReach`), i18n dictionary checks (`inspectDictionaries`), route
  message reach (`inspectMessageReach`), single-word repository path naming
  (`nameViolations`), Tailwind arbitrary and parent-state rules
  (`inspectTailwindSource`), and page frame width rules (`inspectFrameSource`).

## Rejected Alternatives

- Per-file overrides for the compiler plugin: they are a second, hidden list of
  exceptions.
- `Schema make` for errors with a larger stack limit: the limit is a process
  setting that every runtime (Convex, the browser, Node) would need.
- An `async` rule with exemptions for every framework callback: the list of
  callbacks is longer than the code it would protect.
- Judging a configuration file as product code when a product module imports
  it: the one such file must read `process.env`, because Convex evaluates it
  before any Effect runtime exists.

## Tooling Exclusions

Biome excludes `packages/backend/convex/**` because Convex generates its entry
files there, as `packages/backend/AGENTS.md` states. No use-client closure check
exists: the `.server` suffix fails the build when a Client Component reaches a
server-only module, `readEnvironment` rejects a non-public key in the browser, and the
JavaScript budget test measures each route's weight.
