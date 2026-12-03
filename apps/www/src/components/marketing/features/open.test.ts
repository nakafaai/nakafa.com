import { beforeEach, describe, expect, it } from "@effect/vitest";
import { Effect } from "effect";
import { openFeatureSections } from "@/components/marketing/features/open";
import { CONSUMER_FEATURE_SLUGS } from "@/lib/marketing/slugs";

const { home, opened } = vi.hoisted(() => ({
  home: {
    closing: { id: "closing" },
    lesson: { id: "lesson" },
    medals: { id: "medals" },
    memory: { id: "memory" },
    nina: { id: "nina" },
    privacy: { id: "privacy" },
    tryout: { id: "tryout" },
  },
  opened: vi.fn<(code: unknown) => Promise<void>>(() => Promise.resolve()),
}));

vi.mock("@/components/marketing/about/later", () => ({
  homeSections: home,
}));

vi.mock("@/components/marketing/shared/code", () => ({
  openLaterCode: (code: unknown) => opened(code),
}));

describe("consumer feature section opener", () => {
  beforeEach(() => {
    opened.mockClear();
  });

  it.effect(
    "opens the showcase sections for every consumer feature slug and skips unknown slugs",
    () =>
      Effect.gen(function* () {
        for (const slug of CONSUMER_FEATURE_SLUGS) {
          opened.mockClear();
          yield* Effect.promise(() => openFeatureSections(slug));
          expect(opened).toHaveBeenCalledWith(home.closing);
        }
        opened.mockClear();
        yield* Effect.promise(() => openFeatureSections("unknown-feature"));
        expect(opened).not.toHaveBeenCalled();
      })
  );
});
