// @vitest-environment node
import { describe, expect, it } from "@effect/vitest";
import { Effect } from "effect";
import { readTryoutEntryPath } from "@/components/tryout/route/hub.server";
import { getShellArticleNavigation } from "@/lib/content/article/navigation";
import { getShellPageNavigation } from "@/lib/content/page/navigation";
import { readMarketingShell } from "@/lib/marketing/shell.server";

vi.mock("@/lib/content/article/navigation", () => ({
  getShellArticleNavigation: vi.fn(() =>
    Effect.succeed([{ href: "/articles/math" }])
  ),
}));

vi.mock("@/lib/content/page/navigation", () => ({
  getShellPageNavigation: vi.fn(() => Effect.succeed(null)),
}));

vi.mock("@/components/tryout/route/hub.server", () => ({
  readTryoutEntryPath: vi.fn((locale: string) =>
    Effect.succeed(locale === "id" ? "try-out/indonesia" : null)
  ),
}));

describe("marketing shell", () => {
  it.effect(
    "reads the article and page navigation and the try-out entry of the locale",
    () =>
      Effect.gen(function* () {
        expect(yield* readMarketingShell("id")).toStrictEqual({
          articleNavigation: [{ href: "/articles/math" }],
          pageNavigation: null,
          tryoutEntry: "try-out/indonesia",
        });
        expect(getShellArticleNavigation).toHaveBeenCalledWith("id");
        expect(getShellPageNavigation).toHaveBeenCalledWith("id");
        expect(readTryoutEntryPath).toHaveBeenCalledWith("id");
      })
  );

  it.effect("has no try-out entry where the locale has no try-outs", () =>
    Effect.gen(function* () {
      expect((yield* readMarketingShell("en")).tryoutEntry).toBeNull();
    })
  );
});
