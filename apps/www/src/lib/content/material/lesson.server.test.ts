// @vitest-environment node

import { beforeEach, describe, expect, it } from "@effect/vitest";
import { GitCommitShaSchema } from "@nakafa/aksara-contracts/ids";
import { Effect } from "effect";
import { readMaterialPage } from "@/lib/content/material/lesson.server";
import { previewProjection } from "@/test/manifest";
import {
  testProgramRoot,
  testPublishedProgram,
} from "@/test/published/program";

const mocks = vi.hoisted(() => ({
  canonicalBroken: false,
  catalog: vi.fn(),
  namespaceMissing: false,
  placements: vi.fn(),
  publication: vi.fn(),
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

vi.mock("@/lib/content/material/publication", () => ({
  getMaterialPublication: mocks.publication,
}));

vi.mock("@/lib/content/material/context", () => ({
  readPublishedMaterialPlacements: mocks.placements,
}));

vi.mock("@/lib/content/program/catalog", () => ({
  readPublishedProgramCatalog: mocks.catalog,
}));

function publishedLesson(sourceRevision: typeof revision | null) {
  return {
    model: {
      alternates: [previewProjection],
      projection: previewProjection,
      siblings: [previewProjection],
    },
    published: {
      body: { children: [], kind: "fragment" },
      headings: [],
      metadata: previewProjection.metadata,
      rawMdx: "# Lesson",
      sourcePath:
        "packages/corpus/material/lesson/high-school/mathematics/functions/en.mdx",
      sourceRevision,
    },
  };
}

const INPUT = {
  lesson: ["function-concept"],
  locale: "en",
  subject: "mathematics",
  topic: "functions",
};

beforeEach(() => {
  vi.clearAllMocks();
  mocks.canonicalBroken = false;
  mocks.namespaceMissing = false;
  mocks.placements.mockReturnValue(Effect.succeed([]));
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
  mocks.publication.mockReturnValue(
    Effect.succeedSome(publishedLesson(revision))
  );
});

describe("readMaterialPage", () => {
  it.effect(
    "returns NotFound when lesson segments or namespace are empty",
    () =>
      Effect.gen(function* () {
        expect(yield* readMaterialPage({ ...INPUT, lesson: [] })).toEqual({
          _tag: "NotFound",
        });
        mocks.namespaceMissing = true;
        expect(yield* readMaterialPage(INPUT)).toEqual({ _tag: "NotFound" });
      })
  );

  it.effect(
    "returns NotFound when the publication or projection is missing",
    () =>
      Effect.gen(function* () {
        mocks.publication.mockReturnValueOnce(Effect.succeedNone);
        expect(yield* readMaterialPage(INPUT)).toEqual({ _tag: "NotFound" });

        mocks.publication.mockReturnValueOnce(
          Effect.succeedSome({
            ...publishedLesson(revision),
            model: { alternates: [], projection: null, siblings: [] },
          })
        );
        expect(yield* readMaterialPage(INPUT)).toEqual({ _tag: "NotFound" });
      })
  );

  it.effect("returns NotFound when the canonical path does not decode", () =>
    Effect.gen(function* () {
      mocks.canonicalBroken = true;
      expect(yield* readMaterialPage(INPUT)).toEqual({ _tag: "NotFound" });
    })
  );

  it.effect(
    "returns Found with source links when the release has a Git revision",
    () =>
      Effect.gen(function* () {
        const result = yield* readMaterialPage(INPUT);
        expect(result._tag).toBe("Found");
        if (result._tag === "Found") {
          expect(result.page.content).toBeUndefined();
          expect(result.page.copySourceUrl).toBeTruthy();
          expect(result.page.sourceUrl).toContain(revision);
          expect(result.page.locale).toBe("en");
          expect(result.page.links).toEqual({
            curricula: [],
            siblings: [],
            topic: {
              publicPath: previewProjection.parentPath,
              title: previewProjection.topicTitle,
            },
          });
        }
      })
  );

  it.effect(
    "returns Found with raw MDX and null source links without a Git revision",
    () =>
      Effect.gen(function* () {
        mocks.publication.mockReturnValueOnce(
          Effect.succeedSome(publishedLesson(null))
        );
        const result = yield* readMaterialPage(INPUT);
        expect(result._tag).toBe("Found");
        if (result._tag === "Found") {
          expect(result.page.content).toBe("# Lesson");
          expect(result.page.copySourceUrl).toBeNull();
          expect(result.page.sourceUrl).toBeNull();
        }
      })
  );
});
