import { beforeEach, describe, expect, it } from "@effect/vitest";
import { Effect } from "effect";
import { openSchoolCapabilitySections } from "@/components/marketing/school/pages/open";
import { SCHOOL_CAPABILITY_SLUGS } from "@/lib/marketing/slugs";

const { opened, sections } = vi.hoisted(() => ({
  opened: vi.fn<(code: unknown) => Promise<void>>(() => Promise.resolve()),
  sections: {
    closing: { id: "closing" },
    exams: { id: "exams" },
    forum: { id: "forum" },
    insight: { id: "insight" },
    library: { id: "library" },
    parents: { id: "parents" },
    player: { id: "player" },
    reports: { id: "reports" },
    tasks: { id: "tasks" },
    year: { id: "year" },
  },
}));

vi.mock("@/components/marketing/school/later", () => ({
  schoolSections: sections,
}));

vi.mock("@/components/marketing/shared/code", () => ({
  openLaterCode: (code: unknown) => opened(code),
}));

describe("school capability section opener", () => {
  beforeEach(() => {
    opened.mockClear();
  });

  it.effect(
    "opens the showcase sections for every school capability slug and skips unknown slugs",
    () =>
      Effect.gen(function* () {
        for (const slug of SCHOOL_CAPABILITY_SLUGS) {
          opened.mockClear();
          yield* Effect.promise(() => openSchoolCapabilitySections(slug));
          expect(opened).toHaveBeenCalledWith(sections.closing);
        }
        opened.mockClear();
        yield* Effect.promise(() =>
          openSchoolCapabilitySections("unknown-school-page")
        );
        expect(opened).not.toHaveBeenCalled();
      })
  );
});
