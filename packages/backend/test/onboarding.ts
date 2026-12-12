import { RegisteredConvexFunction } from "@confect/server";
import {
  LearningProgramKeySchema,
  LearningProgramSchema,
} from "@nakafa/aksara-contracts/program/spec";
import type confectSchema from "@repo/backend/confect/_generated/schema";
import tableNames from "@repo/backend/confect/_generated/tableNames";
import {
  createConvexTestWithAuth,
  seedAuthenticatedUser,
} from "@repo/backend/confect/test.helpers";
import type { Doc } from "@repo/backend/convex/_generated/dataModel";
import {
  activateProgramSnapshot,
  makeProgramSnapshotData,
  makeTechnicalProgram,
} from "@repo/backend/test/program/snapshot";
import { Array as Arr, Effect } from "effect";

/**
 * Creates one isolated authenticated boundary for onboarding behavior. The
 * account is seeded a minute before `now` and the clock then stands at `now`:
 * convex-test runs each mutation after the commits before it, as Convex does,
 * so the onboarding steps a test times keep `now` to themselves.
 */
export const createOnboardingTest = Effect.fn("test.onboarding.create")(
  function* (now: number, role?: Doc<"users">["role"], suffix = "onboarding") {
    yield* Effect.sync(() => vi.setSystemTime(now - 60_000));
    const test = createConvexTestWithAuth();
    const identity = yield* Effect.promise(() =>
      test.mutation((ctx) =>
        seedAuthenticatedUser(ctx, {
          now,
          suffix,
          ...(role === undefined
            ? {}
            : {
                role,
              }),
        })
      )
    );
    yield* Effect.sync(() => vi.setSystemTime(now));
    return {
      authenticated: test.withIdentity({ subject: identity.sessionId }),
      identity,
      test,
    };
  }
);

/** Activates every curriculum key used by onboarding defaults. */
export const activateOnboardingPrograms = Effect.fn(
  "test.onboarding.activatePrograms"
)(function* (test: ReturnType<typeof createConvexTestWithAuth>) {
  const runtimeServices = yield* Effect.context<never>();
  const programs = [
    makeOnboardingProgram(1, "merdeka", "merdeka"),
    makeOnboardingProgram(2, "cambridge-international", "cambridge"),
    makeOnboardingProgram(3, "singapore-moe", "singapore"),
    makeOnboardingProgram(4, "united-states", "united-states"),
  ];
  const data = yield* makeProgramSnapshotData(programs);
  yield* Effect.promise(() =>
    test.mutation((ctx) =>
      Effect.runPromiseWith(runtimeServices)(
        activateProgramSnapshot(data).pipe(
          Effect.provide(
            RegisteredConvexFunction.mutationLayer<typeof confectSchema>(
              tableNames,
              ctx
            )
          )
        )
      )
    )
  );
});

/** Builds one signed school curriculum with a stable onboarding key and slug. */
function makeOnboardingProgram(index: number, key: string, publicSlug: string) {
  const base = makeTechnicalProgram(index);
  const [firstTranslation, ...remainingTranslations] = base.translations;
  return LearningProgramSchema.make({
    ...base,
    key: LearningProgramKeySchema.make(key),
    translations: [
      {
        ...firstTranslation,
        publicSlug,
      },
      ...Arr.map(remainingTranslations, (translation) => ({
        ...translation,
        publicSlug,
      })),
    ],
  });
}
