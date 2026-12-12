import { RegisteredConvexFunction } from "@confect/server";
import { describe, expect, it } from "@effect/vitest";
import { MaterialDomainSchema } from "@nakafa/aksara-contracts/material/domain";
import type confectSchema from "@repo/backend/confect/_generated/schema";
import tableNames from "@repo/backend/confect/_generated/tableNames";
import type { LearningContextStorage } from "@repo/backend/confect/contents/context";
import {
  createCanonicalLearningContext,
  createContextKey,
} from "@repo/backend/confect/contents/context";
import { upsertUserRecent } from "@repo/backend/confect/contents/views/recent";
import type { ContentViewTarget } from "@repo/backend/confect/contents/views/target";
import {
  createConvexTestWithAuth,
  seedAuthenticatedUser,
} from "@repo/backend/confect/test.helpers";
import type { MutationCtx } from "@repo/backend/convex/_generated/server";
import { makeMaterialProjection } from "@repo/backend/test/content/material";
import { Effect } from "effect";

const NOW = Date.UTC(2026, 4, 29, 10, 0, 0);
const CONTEXT_PROGRAM_KEY = "merdeka";
const CONTEXT_NODE_KEY = "class-10-mathematics-vector";
const projection = makeMaterialProjection("en", 1);
const target = {
  ...projection.graph,
  contentKey: projection.contentKey,
  content_id: projection.graph.assetId,
  ...(projection.metadata.description === undefined
    ? {}
    : {
        description: projection.metadata.description,
      }),
  kind: "curriculum-lesson",
  locale: "en",
  materialDomain: MaterialDomainSchema.make("mathematics"),
  materialKey: projection.materialKey,
  parentPath: projection.parentPath,
  route: projection.publicPath,
  section: "material",
  sourcePath: `packages/corpus/${projection.contentKey}/${projection.artifactLocale}.mdx`,
  title: projection.metadata.title,
} satisfies ContentViewTarget;
const placementContext: LearningContextStorage = {
  contextKey: createContextKey({
    mode: "placement",
    nodeKey: CONTEXT_NODE_KEY,
    programKey: CONTEXT_PROGRAM_KEY,
  }),
  contextMaterialKey: projection.materialKey,
  contextMode: "placement",
  contextNodeKey: CONTEXT_NODE_KEY,
  contextParentPath: "curriculum/merdeka/class-10/mathematics",
  contextProgramKey: CONTEXT_PROGRAM_KEY,
  contextPublicPath: "curriculum/merdeka/class-10/mathematics/vector",
  contextSourcePath: projection.contentKey,
};

/** Reads the small recent fixture table used by this test. */
const readRecents = Effect.fn("contents.views.test.readRecents")(function* (
  ctx: MutationCtx
) {
  return yield* Effect.promise(() =>
    ctx.db.query("userLearningRecents").take(10)
  );
});
describe("contents/views/recent", () => {
  it.effect(
    "keeps one user recent row while the latest material context changes",
    () =>
      Effect.gen(function* () {
        const runtimeServices = yield* Effect.context<never>();
        const t = createConvexTestWithAuth();
        const result = yield* Effect.promise(() =>
          t.mutation((ctx) =>
            Effect.runPromiseWith(runtimeServices)(
              Effect.gen(function* () {
                const user = yield* Effect.promise(() =>
                  seedAuthenticatedUser(ctx, {
                    now: NOW,
                    suffix: "recent-context",
                  })
                );
                yield* upsertUserRecent(
                  target,
                  createCanonicalLearningContext(),
                  {
                    lastViewedAt: NOW,
                    userId: user.userId,
                  }
                );
                yield* upsertUserRecent(target, placementContext, {
                  lastViewedAt: NOW + 1000,
                  userId: user.userId,
                });
                const placementRecents = yield* readRecents(ctx);
                yield* upsertUserRecent(
                  target,
                  createCanonicalLearningContext(),
                  {
                    lastViewedAt: NOW + 2000,
                    userId: user.userId,
                  }
                );
                return {
                  placementRecents,
                  recents: yield* readRecents(ctx),
                  userId: user.userId,
                };
              }).pipe(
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
        expect(result.placementRecents).toHaveLength(1);
        expect(result.placementRecents[0]).toMatchObject({
          content_id: target.content_id,
          contextKey: placementContext.contextKey,
          contextMode: "placement",
          contextNodeKey: CONTEXT_NODE_KEY,
          contextProgramKey: CONTEXT_PROGRAM_KEY,
          lastViewedAt: NOW + 1000,
          userId: result.userId,
        });
        expect(result.recents).toHaveLength(1);
        expect(result.recents[0]).toMatchObject({
          content_id: target.content_id,
          contextKey: "canonical",
          contextMode: "canonical",
          lastViewedAt: NOW + 2000,
          userId: result.userId,
        });
        expect(result.recents[0]).not.toHaveProperty("contextNodeKey");
        expect(result.recents[0]).not.toHaveProperty("contextProgramKey");
      })
  );
});
