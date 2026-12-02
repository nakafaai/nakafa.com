// @vitest-environment node

import { beforeEach, describe, expect, it } from "@effect/vitest";
import { GitCommitShaSchema } from "@nakafa/aksara-contracts/ids";
import { Effect } from "effect";
import { readCurriculumIndexPage } from "@/lib/curriculum/catalog.server";
import {
  testProgramRoot,
  testPublishedProgram,
} from "@/test/published/program";

const program = vi.hoisted(() => ({ catalog: vi.fn() }));
const revision = GitCommitShaSchema.make("a".repeat(40));

vi.mock("@/lib/content/program/catalog", () => ({
  readPublishedProgramCatalog: program.catalog,
}));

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
      sourceRevision: revision,
    })
  );
});

describe("readCurriculumIndexPage", () => {
  it.effect(
    "reads curriculum chooser cards, visuals, breadcrumbs, and localized copy",
    () =>
      Effect.gen(function* () {
        const page = yield* readCurriculumIndexPage({ locale: "en" });

        expect(page.locale).toBe("en");
        expect(page.cards).toHaveLength(1);
        expect(page.cards[0]?.route.publicPath).toBe(
          testProgramRoot.publicPath
        );
        expect(page.breadcrumbs).toHaveLength(2);
        expect(page.labels.home).toBeTruthy();
        expect(page.title).toBeTruthy();
      })
  );
});
