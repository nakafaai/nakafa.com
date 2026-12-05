import type { CheckResult } from "afdocs";
import { getChecksSorted, runChecks } from "afdocs";
import { loadConfig } from "afdocs/helpers";
import { Array as Arr, Effect, HashMap, Option, Schema } from "effect";

/** Expected failure while running the external AFDocs site contract. */
class AfdocsError extends Schema.TaggedError<
  AfdocsError,
  { readonly brand: unique symbol }
>()("AfdocsError", {
  cause: Schema.Unknown,
  message: Schema.String,
}) {}

/** Runs every configured AFDocs check against an already-started site. */
export const runAfdocs = Effect.fn("www.checks.runAfdocs")(function* () {
  const config = yield* Effect.tryPromise({
    try: () => loadConfig(),
    catch: (cause) =>
      new AfdocsError({ cause, message: "Unable to load AFDocs config." }),
  });
  const inferredSamplingStrategy =
    config.pages?.length && !config.options?.samplingStrategy
      ? "curated"
      : undefined;
  const report = yield* Effect.tryPromise({
    try: () =>
      runChecks(config.url, {
        ...(config.checks === undefined ? {} : { checkIds: config.checks }),
        ...(config.skipChecks === undefined
          ? {}
          : { skipCheckIds: config.skipChecks }),
        ...config.options,
        ...(inferredSamplingStrategy && {
          samplingStrategy: inferredSamplingStrategy,
        }),
        ...(config.pages === undefined ? {} : { curatedPages: config.pages }),
      }),
    catch: (cause) =>
      new AfdocsError({ cause, message: "AFDocs site checks failed to run." }),
  });
  const results = HashMap.fromIterable<string, CheckResult>(
    Arr.map(report.results, (result): [string, CheckResult] => [
      result.id,
      result,
    ])
  );

  return Arr.map(getChecksSorted(), (check) => ({
    check,
    result: results.pipe(HashMap.get(check.id), Option.getOrUndefined),
  }));
});
