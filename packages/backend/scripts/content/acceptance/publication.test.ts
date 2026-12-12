import { layer as nodeServicesLayer } from "@effect/platform-node/NodeServices";
import { afterEach, describe, expect, it } from "@effect/vitest";
import { TrustedKeySchema } from "@nakafa/aksara-contracts/signature/trusted";
import { acceptanceRuntimeError } from "@repo/backend/scripts/content/acceptance/error";
import type { LocalRuntime } from "@repo/backend/scripts/content/acceptance/local";
import {
  exportRenderer,
  prepareAcceptanceSource,
  publishAcceptanceSource,
} from "@repo/backend/scripts/content/acceptance/publication";
import source from "@repo/backend/scripts/content/acceptance/source.json" with {
  type: "json",
};
import { Array as Arr, Effect, FileSystem, Option } from "effect";

const mocks = vi.hoisted(() => ({ command: vi.fn() }));
vi.mock("@repo/backend/scripts/content/acceptance/command", () => ({
  runAcceptanceCommand: mocks.command,
}));

const fixture = Effect.gen(function* () {
  const fs = yield* FileSystem.FileSystem;
  const directory = yield* fs.makeTempDirectoryScoped({
    prefix: "acceptance-publication-test-",
  });
  const runtime: LocalRuntime = {
    analytics: "http://127.0.0.1:43122",
    app: "http://localhost:3000",
    backend: `${directory}/backend`,
    directory,
    directoryInode: 1n,
    databaseInode: 2n,
    configurationHash: "test-config",
    environmentHash: "test-env",
    publicationToken: "test-publication-token",
    query: "http://127.0.0.1:43120",
    site: "http://127.0.0.1:43121",
    signing: {
      keyId: TrustedKeySchema.fields.keyId.make("test-key"),
      publicKeyPem: "test-public-key",
      privateKeyPath: `${directory}/signing.pem`,
      privateKeyInode: 3n,
      privateKeyHash: "test-private-hash",
    },
  };
  return { fs, runtime };
});

/** The manifest of the contracts this backend installs, which the check compares the pin with. */
const INSTALLED_CONTRACTS = `${import.meta.dirname}/../../../node_modules/@nakafa/aksara-contracts/package.json`;

/** The manifest path of the contracts that the pinned checkout publishes with. */
const pinnedContracts = (runtime: LocalRuntime) =>
  `${runtime.directory}/source/packages/contracts/package.json`;

/**
 * Answers every command, and has the Git checkout write the pinned contracts
 * manifest that `manifest` holds, as a real checkout would.
 */
const checkoutWith = (
  fs: FileSystem.FileSystem,
  runtime: LocalRuntime,
  manifest: string
) =>
  mocks.command.mockImplementation((spec: { args: readonly string[] }) =>
    Arr.contains(spec.args, "checkout")
      ? fs
          .makeDirectory(`${runtime.directory}/source/packages/contracts`, {
            recursive: true,
          })
          .pipe(
            Effect.andThen(
              fs.writeFileString(pinnedContracts(runtime), manifest)
            )
          )
      : Effect.void
  );

describe("pinned Aksara acceptance publication", () => {
  afterEach(() => vi.resetAllMocks());

  it.live(
    "uses only the pinned source and exports the real renderer before local signed publication",
    () =>
      Effect.gen(function* () {
        const { fs, runtime } = yield* fixture;
        mocks.command.mockImplementation(
          (spec: {
            command: string;
            args: readonly string[];
            stdoutPath: string;
          }) =>
            Arr.contains(spec.args, "renderer:manifest")
              ? fs.writeFileString(spec.stdoutPath, "test-real-renderer-output")
              : Effect.void
        );
        const renderer = yield* exportRenderer(
          "/test/nakafa",
          runtime.directory
        );
        // A pin whose contracts equal the installed ones publishes.
        checkoutWith(
          fs,
          runtime,
          yield* fs.readFileString(INSTALLED_CONTRACTS)
        );
        yield* publishAcceptanceSource(runtime, renderer);
        expect(
          yield* fs.readFileString(`${runtime.directory}/renderer.json`)
        ).toBe("test-real-renderer-output");
        expect(
          (yield* fs.stat(`${runtime.directory}/renderer.json`)).mode % 0o1000
        ).toBe(0o600);
        const calls = Arr.map(mocks.command.mock.calls, ([spec]) => spec);
        expect(calls[0]).toMatchObject({
          command: "bun",
          cwd: "/test/nakafa",
          args: ["--silent", "run", "--cwd", "apps/www", "renderer:manifest"],
        });
        expect(
          Arr.map(Arr.take(Arr.drop(calls, 1), 5), ({ command, args }) => [
            command,
            ...args,
          ])
        ).toEqual([
          ["git", "init", "--quiet"],
          ["git", "remote", "add", "origin", source.repository],
          [
            "git",
            "fetch",
            "--quiet",
            "--depth",
            "1",
            "origin",
            source.revision,
          ],
          [
            "git",
            "-c",
            "core.hooksPath=/dev/null",
            "checkout",
            "--quiet",
            "--detach",
            source.revision,
          ],
          ["bun", "install", "--frozen-lockfile"],
        ]);
        expect(Option.getOrThrow(Arr.last(calls))).toMatchObject({
          command: "bun",
          cwd: `${runtime.directory}/source`,
          args: ["run", "--filter", "@nakafa/aksara-cli", "acceptance"],
          sensitiveValues: [runtime.publicationToken],
          env: {
            AKSARA_ACCEPTANCE_ENDPOINT: `${runtime.site}/internal/content/releases`,
            AKSARA_ACCEPTANCE_SOURCE: `${runtime.directory}/source`,
            AKSARA_ACCEPTANCE_REVISION: source.revision,
            AKSARA_ACCEPTANCE_RENDERER: `${runtime.directory}/renderer.json`,
            AKSARA_ACCEPTANCE_PRIVATE_KEY: runtime.signing.privateKeyPath,
            AKSARA_AGENT_SIGNING_KEY_ID: runtime.signing.keyId,
            AKSARA_PUBLICATION_TOKEN: runtime.publicationToken,
            CONVEX_DEPLOY_KEY: undefined,
          },
        });
        expect(calls).toHaveLength(7);
      }).pipe(Effect.provide(nodeServicesLayer))
  );

  it.live(
    "stops before installing or publishing if the exact Git revision cannot be acquired",
    () =>
      Effect.gen(function* () {
        const { runtime } = yield* fixture;
        const failure = acceptanceRuntimeError(
          "test pinned commit unavailable"
        );
        mocks.command.mockImplementation((spec: { args: readonly string[] }) =>
          spec.args[0] === "fetch" ? Effect.fail(failure) : Effect.void
        );
        expect(yield* prepareAcceptanceSource(runtime).pipe(Effect.flip)).toBe(
          failure
        );
        expect(mocks.command).toHaveBeenCalledTimes(3);
        expect(mocks.command).not.toHaveBeenCalledWith(
          expect.objectContaining({ command: "bun" })
        );
      }).pipe(Effect.provide(nodeServicesLayer))
  );

  it.live(
    "stops before installing when the pin publishes with contracts newer than the installed ones",
    () =>
      Effect.gen(function* () {
        const { fs, runtime } = yield* fixture;
        checkoutWith(fs, runtime, '{"version":"999.0.0"}');
        const failure = yield* prepareAcceptanceSource(runtime).pipe(
          Effect.flip
        );
        expect(failure.message).toContain(
          "publishes with @nakafa/aksara-contracts 999.0.0, newer than the"
        );
        expect(mocks.command).toHaveBeenCalledTimes(4);
        expect(mocks.command).not.toHaveBeenCalledWith(
          expect.objectContaining({ command: "bun" })
        );
      }).pipe(Effect.provide(nodeServicesLayer))
  );

  for (const manifest of ['{"version":"9.1"}', "not json"]) {
    it.live(
      `stops before installing when the pinned contracts manifest is ${manifest}`,
      () =>
        Effect.gen(function* () {
          const { fs, runtime } = yield* fixture;
          checkoutWith(fs, runtime, manifest);
          const failure = yield* prepareAcceptanceSource(runtime).pipe(
            Effect.flip
          );
          expect(failure.message).toBe(
            `${pinnedContracts(runtime)} holds no readable MAJOR.MINOR.PATCH contracts version.`
          );
          expect(mocks.command).not.toHaveBeenCalledWith(
            expect.objectContaining({ command: "bun" })
          );
        }).pipe(Effect.provide(nodeServicesLayer))
    );
  }
});
