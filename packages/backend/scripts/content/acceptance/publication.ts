import { GitCommitShaSchema } from "@nakafa/aksara-contracts/ids";
import { runAcceptanceCommand } from "@repo/backend/scripts/content/acceptance/command";
import { acceptanceRuntimeError } from "@repo/backend/scripts/content/acceptance/error";
import type { LocalRuntime } from "@repo/backend/scripts/content/acceptance/local";
import { localConvexEnvironment } from "@repo/backend/scripts/content/acceptance/process";
import source from "@repo/backend/scripts/content/acceptance/source.json" with {
  type: "json",
};
import { Effect, FileSystem, Order, Schema } from "effect";

const AcceptanceSourceSchema = Schema.Struct({
  repository: Schema.Literal("https://github.com/nakafaai/aksara.git"),
  revision: GitCommitShaSchema,
});

/** The manifest of the contracts package this backend installs and decodes every publication request with. */
const INSTALLED_CONTRACTS = `${import.meta.dirname}/../../../node_modules/@nakafa/aksara-contracts/package.json`;

/** A contracts release as Aksara versions it, read part by part so releases compare in order. */
const ContractsVersionSchema = Schema.TemplateLiteralParser([
  Schema.Int,
  ".",
  Schema.Int,
  ".",
  Schema.Int,
]);
const ContractsManifestSchema = Schema.fromJsonString(
  Schema.Struct({ version: Schema.String })
);
const contractsVersionOrder = Order.Tuple([
  Order.Number,
  Order.String,
  Order.Number,
  Order.String,
  Order.Number,
]);

/** Reads the release version that one contracts package manifest declares. */
const readContractsVersion = Effect.fn("acceptance.readContractsVersion")(
  function* (manifest: string) {
    const fs = yield* FileSystem.FileSystem;
    return yield* fs.readFileString(manifest).pipe(
      Effect.flatMap(Schema.decodeEffect(ContractsManifestSchema)),
      Effect.flatMap(({ version }) =>
        Schema.decodeUnknownEffect(ContractsVersionSchema)(version).pipe(
          Effect.map((parts) => ({ parts, version }))
        )
      ),
      Effect.mapError(() =>
        acceptanceRuntimeError(
          `${manifest} holds no readable MAJOR.MINOR.PATCH contracts version.`
        )
      )
    );
  }
);

/**
 * Refuses a pinned Aksara revision whose contracts are newer than the ones this
 * backend installs. Aksara publishes with the contracts of its own checkout,
 * and the backend decodes every request exactly, so a newer contracts release
 * is refused request by request once publication starts. The check says so
 * before anything is installed.
 */
const verifyPinnedContracts = Effect.fn("acceptance.verifyPinnedContracts")(
  function* (checkout: string) {
    const pinned = yield* readContractsVersion(
      `${checkout}/packages/contracts/package.json`
    );
    const installed = yield* readContractsVersion(INSTALLED_CONTRACTS);
    if (
      Order.isGreaterThan(contractsVersionOrder)(pinned.parts, installed.parts)
    ) {
      return yield* acceptanceRuntimeError(
        `The pinned Aksara revision publishes with @nakafa/aksara-contracts ${pinned.version}, newer than the ${installed.version} this repository installs, so the backend would refuse its publication. Pin an Aksara revision whose packages/contracts version is ${installed.version} or older, or adopt ${pinned.version} first.`
      );
    }
  }
);

/** Installs only the reviewed Aksara revision owned by this acceptance reservation. */
export const prepareAcceptanceSource = Effect.fn("acceptance.prepareSource")(
  function* (runtime: LocalRuntime) {
    const fs = yield* FileSystem.FileSystem;
    const selected = yield* Schema.decodeUnknownEffect(AcceptanceSourceSchema)(
      source
    );
    const checkout = `${runtime.directory}/source`;
    yield* fs.makeDirectory(checkout, { mode: 0o700 });
    const command = Effect.fn("acceptance.sourceCommand")(function* (
      executable: string,
      args: readonly string[]
    ) {
      yield* runAcceptanceCommand({
        command: executable,
        args,
        cwd: checkout,
        env: localConvexEnvironment,
        operation: "Pinned Aksara acceptance source",
        reportStderr: true,
        stdoutPath: `${runtime.directory}/source.log`,
        stderrPath: `${runtime.directory}/source.log`,
      });
    });
    yield* command("git", ["init", "--quiet"]);
    yield* command("git", ["remote", "add", "origin", selected.repository]);
    yield* command("git", [
      "fetch",
      "--quiet",
      "--depth",
      "1",
      "origin",
      selected.revision,
    ]);
    yield* command("git", [
      "-c",
      "core.hooksPath=/dev/null",
      "checkout",
      "--quiet",
      "--detach",
      selected.revision,
    ]);
    yield* verifyPinnedContracts(checkout);
    yield* command("bun", ["install", "--frozen-lockfile"]);
    return { checkout, revision: selected.revision };
  }
);

/**
 * Writes the renderer manifest of this checkout into a runtime directory and
 * returns its path. The publication reads it, and the prepared runtime's key
 * hashes it, so a renderer change prepares again.
 */
export const exportRenderer = Effect.fn("acceptance.exportRenderer")(function* (
  root: string,
  directory: string
) {
  const fs = yield* FileSystem.FileSystem;
  const renderer = `${directory}/renderer.json`;
  yield* fs.writeFileString(renderer, "", { mode: 0o600 });
  yield* runAcceptanceCommand({
    command: "bun",
    args: ["--silent", "run", "--cwd", "apps/www", "renderer:manifest"],
    cwd: root,
    operation: "Acceptance renderer export",
    reportStderr: true,
    stdoutPath: renderer,
    stderrPath: `${directory}/renderer.log`,
  });
  return renderer;
});

/** Seeds a new local database through Aksara's signed production publication protocol, with the exported renderer. */
export const publishAcceptanceSource = Effect.fn("acceptance.publishSource")(
  function* (runtime: LocalRuntime, renderer: string) {
    const pinned = yield* prepareAcceptanceSource(runtime);
    yield* runAcceptanceCommand({
      command: "bun",
      args: ["run", "--filter", "@nakafa/aksara-cli", "acceptance"],
      cwd: pinned.checkout,
      env: {
        ...localConvexEnvironment,
        AKSARA_ACCEPTANCE_ENDPOINT: `${runtime.site}/internal/content/releases`,
        AKSARA_ACCEPTANCE_PRIVATE_KEY: runtime.signing.privateKeyPath,
        AKSARA_ACCEPTANCE_RENDERER: renderer,
        AKSARA_ACCEPTANCE_REVISION: pinned.revision,
        AKSARA_ACCEPTANCE_SOURCE: pinned.checkout,
        AKSARA_AGENT_SIGNING_KEY_ID: runtime.signing.keyId,
        AKSARA_PUBLICATION_TOKEN: runtime.publicationToken,
      },
      operation: "Signed acceptance publication",
      reportStderr: true,
      sensitiveValues: [runtime.publicationToken],
      stdoutPath: `${runtime.directory}/publication.log`,
      stderrPath: `${runtime.directory}/publication.log`,
    });
    // Authored sources and the private signer belong only to this isolated lifecycle.
    // The database and its key remain until explicit ownership-checked cleanup.
  }
);
