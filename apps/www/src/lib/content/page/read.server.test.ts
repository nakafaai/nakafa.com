// @vitest-environment node
import { describe, expect, it } from "@effect/vitest";
import { Effect, Option } from "effect";
import { readPublishedPageCatalog } from "@/lib/content/page/catalog";
import { renderCurrentPublishedPage } from "@/lib/content/page/published";
import { readLegalPageHandler } from "@/lib/content/page/read.server";
import { testPageProjection } from "@/test/published/page";

vi.mock("@tanstack/react-start/server", () => ({
  getRequest: () => new Request("https://nakafa.com/en/privacy-policy"),
}));

const readCurriculaCatalogMock = vi.hoisted(() =>
  vi.fn(() => Effect.succeed([]))
);
const readCurriculaOptionsMock = vi.hoisted(() => vi.fn(() => []));

vi.mock("@/lib/curriculum/model", () => ({
  readRuntimeCurriculumCatalog: readCurriculaCatalogMock,
  readRuntimeCurriculumOptions: readCurriculaOptionsMock,
}));

/** A signed page with its rendered body, as the published read answers it. */
const signedPage = (projection: typeof testPageProjection) => ({
  body: "rendered legal body",
  projection,
});

/** The signed page that the published read answers with in the current test. */
let currentPage: Option.Option<ReturnType<typeof signedPage>> = Option.none();

vi.mock("@/lib/content/page/published", () => ({
  renderCurrentPublishedPage: vi.fn(() => Effect.succeed(currentPage)),
}));

vi.mock("@/lib/content/page/catalog", () => ({
  readPublishedPageCatalog: vi.fn(() => Effect.succeed({})),
  verifyPublishedPageCatalog: vi.fn(() => Effect.succeed([])),
}));

describe("legal page head facts", () => {
  it("answers missing for a path that the contracts refuse", async () => {
    await expect(
      readLegalPageHandler({ data: { locale: "en", publicPath: "" } })
    ).resolves.toStrictEqual({ _tag: "Missing" });
    expect(renderCurrentPublishedPage).not.toHaveBeenCalled();
  });

  it("answers missing when no signed page answers the path", async () => {
    await expect(
      readLegalPageHandler({
        data: { locale: "en", publicPath: "privacy-policy" },
      })
    ).resolves.toStrictEqual({ _tag: "Missing" });
    expect(readPublishedPageCatalog).not.toHaveBeenCalled();
  });

  it("returns the metadata and the alternates of a signed legal page", async () => {
    currentPage = Option.some(signedPage(testPageProjection));
    const facts = await readLegalPageHandler({
      data: { locale: "en", publicPath: "privacy-policy" },
    });
    expect(facts._tag).toBe("Legal");
    expect(facts).toMatchObject({
      body: "rendered legal body",
      metadata: testPageProjection.metadata,
    });
  });

  it("returns marketing presentation facts with FAQs and curricula for signed marketing pages", async () => {
    const faqs = [
      { answer: "Free for every student.", question: "Is it free?" },
      { answer: "Works on any phone.", question: "Does it work on mobile?" },
      { answer: "Four languages included.", question: "Which languages?" },
      { answer: "Real 3D STEM labs.", question: "What labs are included?" },
      { answer: "Backed by primary sources.", question: "How is it verified?" },
    ];
    currentPage = Option.some(
      signedPage({
        ...testPageProjection,
        metadata: {
          ...testPageProjection.metadata,
          action: { label: "Open a 3D lab", target: "curricula" },
          audience: "consumer",
          faqs,
          faqTitle: "Frequently asked questions",
          presentation: "marketing",
        },
      })
    );
    const facts = await readLegalPageHandler({
      data: { locale: "en", publicPath: "features/3d-labs" },
    });
    expect(facts._tag).toBe("Marketing");
    expect(facts).toMatchObject({
      action: { label: "Open a 3D lab", target: "curricula" },
      audience: "consumer",
      body: "rendered legal body",
      curricula: [],
      faqs,
      faqTitle: "Frequently asked questions",
    });
    expect(readCurriculaCatalogMock).toHaveBeenCalledWith("en");
  });
});
