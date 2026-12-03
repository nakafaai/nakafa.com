import { beforeEach, describe, expect, it } from "@effect/vitest";
import { Effect } from "effect";
import { openCompareSections } from "@/components/marketing/shared/open";
import { COMPARE_SLUGS } from "@/lib/marketing/slugs";

const { home, opened, school } = vi.hoisted(() => ({
  home: {
    closing: { id: "home-closing" },
    lesson: { id: "home-lesson" },
    nina: { id: "home-nina" },
    tryout: { id: "home-tryout" },
  },
  opened: vi.fn<(code: unknown) => Promise<void>>(() => Promise.resolve()),
  school: {
    closing: { id: "school-closing" },
    exams: { id: "school-exams" },
    forum: { id: "school-forum" },
    player: { id: "school-player" },
  },
}));

vi.mock("@/components/marketing/about/later", () => ({
  homeSections: home,
}));

vi.mock("@/components/marketing/school/later", () => ({
  schoolSections: school,
}));

vi.mock("@/components/marketing/shared/code", () => ({
  openLaterCode: (code: unknown) => opened(code),
}));

describe("comparison section opener", () => {
  beforeEach(() => {
    opened.mockClear();
  });

  it.effect(
    "opens widgets for every known comparison slug and skips unknown slugs",
    () =>
      Effect.gen(function* () {
        for (const slug of COMPARE_SLUGS) {
          opened.mockClear();
          yield* Effect.promise(() => openCompareSections(slug));
          expect(opened).toHaveBeenCalled();
        }
        opened.mockClear();
        yield* Effect.promise(() => openCompareSections("unknown-competitor"));
        expect(opened).not.toHaveBeenCalled();
      })
  );
});
