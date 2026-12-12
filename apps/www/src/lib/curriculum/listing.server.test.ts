// @vitest-environment node

import { beforeEach, describe, expect, it } from "@effect/vitest";
import { Effect, HashSet } from "effect";
import { readUnlistedCurriculumPaths } from "@/lib/curriculum/listing.server";
import {
  testProgramClass,
  testProgramRoot,
  testProgramSubject,
  testPublishedProgram,
} from "@/test/published/program";

const program = vi.hoisted(() => ({
  cards: vi.fn(),
  catalog: vi.fn(),
  route: vi.fn(),
}));

vi.mock("@/lib/content/program/catalog", () => ({
  readPublishedProgramCatalog: program.catalog,
}));
vi.mock("@/lib/content/program/route", () => ({
  readPublishedProgramRoute: program.route,
}));
vi.mock("@/lib/content/program/cards", () => ({
  readPublishedMaterialCards: program.cards,
}));

/** The pages each route of the tree opens: a root of one class (and a hidden one), and the class's subject. */
function readChildren(publicPath: string) {
  if (publicPath === testProgramRoot.publicPath) {
    return [testProgramClass, { ...testProgramClass, sitemap: false }];
  }
  return publicPath === testProgramClass.publicPath ? [testProgramSubject] : [];
}

/** Serves the tree, each route with its own place and the pages it opens. */
function serveTree() {
  program.route.mockImplementation((_locale: string, publicPath: string) =>
    Effect.succeed({
      children: readChildren(publicPath),
      contexts: [],
      groups: [],
      materials: [],
      route: { ...testProgramSubject, publicPath },
    })
  );
}

/** Answers with the subject's lesson cards, and no card for any other route. */
function serveLessons(subjectLessons: number) {
  program.cards.mockImplementation((input) =>
    Effect.succeed(
      input.route.publicPath === testProgramSubject.publicPath
        ? Array.from({ length: subjectLessons }, () => ({ items: [] }))
        : []
    )
  );
}

beforeEach(() => {
  program.catalog.mockReset().mockReturnValue(
    Effect.succeed({
      entries: [
        {
          program: testPublishedProgram,
          route: testProgramRoot,
          translation: testPublishedProgram.translations[0],
        },
      ],
      sourceRevision: null,
    })
  );
  program.route.mockReset();
  program.cards.mockReset();
  serveTree();
});

describe("readUnlistedCurriculumPaths", () => {
  it.effect(
    "walks every curriculum from its root and collects each page that lists no lessons",
    () =>
      Effect.gen(function* () {
        serveLessons(1);

        expect(yield* readUnlistedCurriculumPaths("en")).toStrictEqual(
          HashSet.make(testProgramRoot.publicPath, testProgramClass.publicPath)
        );
      })
  );

  it.effect("collects a subject whose lessons are not out yet", () =>
    Effect.gen(function* () {
      serveLessons(0);

      expect(yield* readUnlistedCurriculumPaths("en")).toStrictEqual(
        HashSet.make(
          testProgramRoot.publicPath,
          testProgramClass.publicPath,
          testProgramSubject.publicPath
        )
      );
    })
  );

  it.effect("reads a route the release no longer places as a hub", () =>
    Effect.gen(function* () {
      program.route.mockImplementation(() =>
        Effect.succeed({ children: [], route: null })
      );

      expect(yield* readUnlistedCurriculumPaths("en")).toStrictEqual(
        HashSet.make(testProgramRoot.publicPath)
      );
      expect(program.cards).not.toHaveBeenCalled();
    })
  );
});
