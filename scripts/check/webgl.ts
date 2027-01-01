import {
  Array as Arr,
  Effect,
  FileSystem,
  HashSet,
  MutableHashSet,
  MutableList,
  Option,
  Path,
  Result,
  String as Str,
} from "effect";
import type { SourceFile } from "tsrs/ast";
import {
  onDemandSpecifiers,
  resolveModule,
  staticSpecifiers,
} from "#scripts/check/imports";
import { descendants, parseSources } from "#scripts/check/source";

/**
 * MathVisual's folder. A lesson draws a visual's still from its modules, and the scene that replaces the still loads
 * on demand (`import()` in `deferred.tsx`), so a lesson that shows a still downloads no WebGL engine.
 */
const VISUAL_FOLDER = "apps/www/src/lib/content/renderer/client/base/visual/";
/** The modules a chain can run through: the app's own and every workspace package's. */
const MODULE_PATTERN = /^(?:apps\/www\/src|packages\/[^/]+)\/.+\.tsx?$/u;
/** Declarations, tests and Playwright specs, which no page loads. */
const NON_RUNTIME_PATTERN = /\.(?:d|test|browser)\.tsx?$/u;
/** three.js, and the React renderers built on it, which load it. */
const ENGINE_PATTERN = /^(?:three|@react-three\/[^/]+)(?:\/.*)?$/u;
const RULE =
  "load the module that needs three.js through import(), as the visual's scene loads, so a lesson that shows the still downloads no WebGL engine";

/** A module on a chain of static imports, which runs from an entry of the visual's folder to this one. */
interface Route {
  readonly chain: readonly string[];
  readonly file: string;
  readonly sourceFile: SourceFile;
}

/**
 * Reads and parses modules by their repository paths, in one compiler. The parsed modules live as long as the scope
 * that the caller runs the walk in.
 */
const parseModules = Effect.fn("RepositoryPolicy.parseWebglModules")(function* (
  root: string,
  files: readonly string[]
) {
  const fileSystem = yield* FileSystem.FileSystem;
  const path = yield* Path.Path;
  const sources = yield* Effect.forEach(files, (file) =>
    Effect.map(
      fileSystem.readFileString(path.join(root, file)),
      (sourceText) => ({
        file,
        sourceText,
      })
    )
  );
  return (yield* parseSources(sources)).modules;
});

/** The modules that a module loads: through a static import or re-export, and, when `onDemand` is set, through `import()`. */
function loadedModules(
  modules: HashSet.HashSet<string>,
  route: Pick<Route, "file" | "sourceFile">,
  onDemand: boolean
) {
  const specifiers = onDemand
    ? Arr.appendAll(
        staticSpecifiers(route.sourceFile),
        onDemandSpecifiers(descendants(route.sourceFile))
      )
    : staticSpecifiers(route.sourceFile);
  return Arr.filterMap(specifiers, (specifier) =>
    Option.match(
      resolveModule(
        (file) => HashSet.has(modules, file),
        route.file,
        specifier
      ),
      { onNone: () => Result.failVoid, onSome: Result.succeed }
    )
  );
}

/** One finding per package of the WebGL engine that a reached module imports, with the chain that reaches it. */
function engineFindings(route: Route) {
  return Arr.map(
    Arr.dedupe(
      Arr.filter(staticSpecifiers(route.sourceFile), (specifier) =>
        ENGINE_PATTERN.test(specifier)
      )
    ),
    (name) => `${Arr.join(route.chain, " -> ")} imports "${name}": ${RULE}.`
  );
}

/**
 * Walks the static imports breadth first from the entries, reading one level of modules per compiler, and returns the
 * findings of every module it reaches. A module keeps the first chain that reaches it, which is the shortest one.
 */
const walk = Effect.fn("RepositoryPolicy.walkWebgl")(function* (
  root: string,
  modules: HashSet.HashSet<string>,
  entries: readonly Route[]
) {
  const findings = MutableList.make<string>();
  const seen = MutableHashSet.fromIterable(
    Arr.map(entries, ({ file }) => file)
  );
  let level = entries;
  while (Arr.isReadonlyArrayNonEmpty(level)) {
    MutableList.appendAll(findings, Arr.flatMap(level, engineFindings));
    const next = Arr.dedupeWith(
      Arr.flatMap(level, (route) =>
        Arr.filterMap(loadedModules(modules, route, false), (file) =>
          MutableHashSet.has(seen, file)
            ? Result.failVoid
            : Result.succeed({ chain: Arr.append(route.chain, file), file })
        )
      ),
      (left, right) => left.file === right.file
    );
    for (const { file } of next) {
      MutableHashSet.add(seen, file);
    }
    // The last level loads nothing new, and a compiler without a module has nothing to parse.
    const parsed = Arr.isReadonlyArrayEmpty(next)
      ? []
      : yield* parseModules(
          root,
          Arr.map(next, ({ file }) => file)
        );
    level = Arr.zipWith(next, parsed, (target, { sourceFile }) => ({
      ...target,
      sourceFile,
    }));
  }
  return MutableList.takeAll(findings);
});

/**
 * Reports each module that a lesson loads to draw a visual's still and that imports three.js or a React renderer
 * built on it. The walk starts at the entries of MathVisual's folder, the modules that no module of the folder loads
 * (`math.tsx`, which the content registry renders), and follows static imports and re-exports through the app and
 * the workspace packages; an `import()` ends a chain, as the scene's does. Each finding names the shortest chain. A
 * repository without the folder has no findings.
 */
export const inspectWebglReach = Effect.fn(
  "RepositoryPolicy.inspectWebglReach"
)(function* (root: string, files: readonly string[]) {
  const path = yield* Path.Path;
  const relativePath = (file: string) =>
    Arr.join(Str.split(path.relative(root, file), path.sep), "/");
  const runtime = Arr.filter(
    Arr.map(files, relativePath),
    (file) => MODULE_PATTERN.test(file) && !NON_RUNTIME_PATTERN.test(file)
  );
  const folder = Arr.filter(runtime, (file) =>
    Str.startsWith(VISUAL_FOLDER)(file)
  );
  if (Arr.isReadonlyArrayEmpty(folder)) {
    return [];
  }
  const modules = HashSet.fromIterable(runtime);
  return yield* Effect.gen(function* () {
    const parsed = yield* parseModules(root, folder);
    const loaded = HashSet.fromIterable(
      Arr.flatMap(parsed, (module) => loadedModules(modules, module, true))
    );
    const entries = Arr.filterMap(parsed, ({ file, sourceFile }) =>
      HashSet.has(loaded, file)
        ? Result.failVoid
        : Result.succeed({ chain: [file], file, sourceFile })
    );
    return yield* walk(root, modules, entries);
  }).pipe(Effect.scoped);
});
