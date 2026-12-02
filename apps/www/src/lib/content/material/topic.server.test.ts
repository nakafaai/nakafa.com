// @vitest-environment node

import { beforeEach, describe, expect, it } from "@effect/vitest";
import { GitCommitShaSchema } from "@nakafa/aksara-contracts/ids";
import { Effect } from "effect";
import { readMaterialTopicPage } from "@/lib/content/material/topic.server";
import {
  previewDeProjection,
  previewIdProjection,
  previewMsProjection,
  previewNextProjection,
  previewProjection,
} from "@/test/manifest";
import {
  testProgramRoot,
  testPublishedProgram,
} from "@/test/published/program";

const mocks = vi.hoisted(() => ({
  canonicalBroken: false,
  catalog: vi.fn(),
  lead: vi.fn(),
  namespaceMissing: false,
  placements: vi.fn(),
  route: vi.fn(),
}));

const revision = GitCommitShaSchema.make("a".repeat(40));

vi.mock("@repo/contents/route/surface", async (importOriginal) => {
  const original =
    await importOriginal<typeof import("@repo/contents/route/surface")>();
  return {
    ...original,
    readNamespaceSegment: (
      kind: Parameters<typeof original.readNamespaceSegment>[0],
      locale: Parameters<typeof original.readNamespaceSegment>[1]
    ) =>
      mocks.namespaceMissing
        ? undefined
        : original.readNamespaceSegment(kind, locale),
  };
});

vi.mock("@repo/internationalization/src/rewrite", async (importOriginal) => {
  const original =
    await importOriginal<
      typeof import("@repo/internationalization/src/rewrite")
    >();
  return {
    ...original,
    toCanonicalPath: (pathname: string) =>
      mocks.canonicalBroken
        ? "not-an-address"
        : original.toCanonicalPath(pathname),
  };
});

vi.mock("@/lib/content/material/sitemap", () => ({
  readPublishedMaterialTopicLead: mocks.lead,
}));

vi.mock("@/lib/content/material/route", () => ({
  readPublishedMaterialRoute: mocks.route,
}));

vi.mock("@/lib/content/material/context", () => ({
  readPublishedMaterialPlacements: mocks.placements,
}));

vi.mock("@/lib/content/program/catalog", () => ({
  readPublishedProgramCatalog: mocks.catalog,
}));

const INPUT = {
  locale: "en",
  subject: "mathematics",
  topic: "function-composition-inverse-function",
};

beforeEach(() => {
  vi.clearAllMocks();
  mocks.canonicalBroken = false;
  mocks.namespaceMissing = false;
  mocks.lead.mockReturnValue(Effect.succeedSome(previewProjection.publicPath));
  mocks.route.mockReturnValue(
    Effect.succeed({
      alternates: [
        previewProjection,
        previewIdProjection,
        previewDeProjection,
        previewMsProjection,
      ],
      projection: previewProjection,
      siblings: [previewNextProjection, previewProjection],
    })
  );
  mocks.placements.mockReturnValue(
    Effect.succeed([
      {
        context: {
          nodeKey: "unit-functions",
          programKey: testPublishedProgram.key,
        },
        hash: "functions",
        label: "Functions",
        parent: { publicPath: "curriculum/merdeka/class-11/mathematics" },
        resolvedCanonicalPath: previewProjection.parentPath,
        trail: [
          { label: "Kurikulum Merdeka", publicPath: "curriculum/merdeka" },
          { label: "Class 11", publicPath: "curriculum/merdeka/class-11" },
          {
            label: "Mathematics",
            publicPath: "curriculum/merdeka/class-11/mathematics",
          },
        ],
      },
    ])
  );
  mocks.catalog.mockReturnValue(
    Effect.succeed({
      entries: [
        {
          program: testPublishedProgram,
          route: testProgramRoot,
          translation: testPublishedProgram.translations[0],
        },
      ],
      sourceRevision: revision,
    })
  );
});

describe("readMaterialTopicPage", () => {
  it.effect("returns NotFound when namespace is unavailable", () =>
    Effect.gen(function* () {
      mocks.namespaceMissing = true;
      expect(yield* readMaterialTopicPage(INPUT)).toEqual({
        _tag: "NotFound",
      });
    })
  );

  it.effect("returns NotFound when no lesson exists for the topic", () =>
    Effect.gen(function* () {
      mocks.lead.mockReturnValueOnce(Effect.succeedNone);
      expect(yield* readMaterialTopicPage(INPUT)).toEqual({
        _tag: "NotFound",
      });
    })
  );

  it.effect(
    "returns NotFound when the resolved lead lesson has no active projection",
    () =>
      Effect.gen(function* () {
        mocks.route.mockReturnValueOnce(
          Effect.succeed({
            alternates: [],
            projection: null,
            siblings: [],
          })
        );
        expect(yield* readMaterialTopicPage(INPUT)).toEqual({
          _tag: "NotFound",
        });
      })
  );

  it.effect("returns NotFound when the canonical path does not decode", () =>
    Effect.gen(function* () {
      mocks.canonicalBroken = true;
      expect(yield* readMaterialTopicPage(INPUT)).toEqual({
        _tag: "NotFound",
      });
    })
  );

  it.effect(
    "returns Found with ordered lessons, deduplicated placements, breadcrumbs, and alternates",
    () =>
      Effect.gen(function* () {
        const result = yield* readMaterialTopicPage(INPUT);
        expect(result._tag).toBe("Found");
        if (result._tag === "Found") {
          expect(result.page.topicTitle).toBe(
            "Function Composition and Inverse Function"
          );
          expect(result.page.canonicalPath).toBe(
            "/en/materials/mathematics/function-composition-inverse-function"
          );
          expect(result.page.lessons).toEqual([
            {
              description: previewProjection.metadata.description,
              publicPath: previewProjection.publicPath,
              title: previewProjection.metadata.title,
            },
            {
              description: previewNextProjection.metadata.description,
              publicPath: previewNextProjection.publicPath,
              title: previewNextProjection.metadata.title,
            },
          ]);
          expect(result.page.placements).toEqual([
            {
              hash: "functions",
              label: "Functions",
              publicPath: "curriculum/merdeka/class-11/mathematics",
              trail: "Kurikulum Merdeka / Class 11 / Mathematics",
            },
          ]);
          expect(result.page.titleParts).toEqual([
            "Function Composition and Inverse Function",
            "Mathematics Class 11",
            "2 Lessons",
          ]);
          expect(result.page.description).toContain(
            "Function Composition and Inverse Function"
          );
          expect(result.page.alternates).toHaveLength(5);
          expect(result.page.breadcrumbs).toHaveLength(6);
        }
      })
  );
});
