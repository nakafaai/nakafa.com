import { describe, expect, it } from "@effect/vitest";
import { Array as Arr } from "effect";
import { createTryoutHead } from "@/components/tryout/route/head";

const page = {
  canonicalPath: "/en/try-out/indonesia",
  description: "Latihan soal",
  image: "https://nakafa.com/og/try-out.png",
  locale: "en",
  title: "Indonesia",
} as const;

describe("createTryoutHead", () => {
  it("names the page title and lets search engines index a catalog page", () => {
    const head = createTryoutHead({ ...page, indexable: true, jsonLd: [] });

    expect(head.meta).toContainEqual({
      title: expect.stringContaining("Indonesia"),
    });
    expect(head.meta).toContainEqual({
      content: "index,follow,max-snippet:-1,max-image-preview:large",
      name: "robots",
    });
    expect(head.meta).toContainEqual({
      content: "Latihan soal",
      name: "description",
    });
  });

  it("keeps an absolute title as the whole title, without the site name", () => {
    const head = createTryoutHead({
      ...page,
      indexable: false,
      jsonLd: [],
      title: { absolute: "Set 1" },
    });

    expect(head.meta).toContainEqual({ title: "Set 1" });
  });

  it("joins title parts within the title budget, the last dropping first", () => {
    const head = createTryoutHead({
      ...page,
      indexable: true,
      jsonLd: [],
      title: [
        "General Knowledge and Understanding",
        "Set 1",
        "SNBT 2027 UTBK Indonesia",
      ],
    });

    expect(head.meta).toContainEqual({
      title: "General Knowledge and Understanding - Set 1",
    });
  });

  it("keeps an attempt page out of search results, and lets bare sets stay followable", () => {
    const head = createTryoutHead({ ...page, indexable: false, jsonLd: [] });

    expect(head.meta).toContainEqual({
      content: "noindex,nofollow",
      name: "robots",
    });

    const followable = createTryoutHead({
      ...page,
      indexable: false,
      jsonLd: [],
      robotsFollow: true,
    });
    expect(followable.meta).toContainEqual({
      content: "noindex,follow",
      name: "robots",
    });
    expect(followable.meta).toContainEqual({
      content: "noindex,follow,noimageindex",
      name: "googlebot",
    });
  });

  it("links each locale's address that the catalog resolved, which can differ by slug", () => {
    const head = createTryoutHead({
      ...page,
      alternates: [
        {
          href: "https://nakafa.com/en/try-out/set/general-reasoning",
          hreflang: "en",
        },
        {
          href: "https://nakafa.com/id/try-out/set/penalaran-umum",
          hreflang: "id",
        },
      ],
      indexable: true,
      jsonLd: [],
    });

    expect(head.links).toContainEqual({
      href: "https://nakafa.com/id/try-out/set/penalaran-umum",
      hreflang: "id",
      rel: "alternate",
    });
  });

  it("emits the canonical link first and then the JSON-LD nodes in order", () => {
    const first = { "@type": "BreadcrumbList" };
    const second = { "@type": "WebPage" };
    const head = createTryoutHead({
      ...page,
      indexable: true,
      jsonLd: [first, second],
    });

    expect(head.links[0]).toEqual({
      href: "https://nakafa.com/en/try-out/indonesia",
      rel: "canonical",
    });
    const scripts = Arr.filter(head.meta, (entry) => "script:ld+json" in entry);
    expect(scripts).toEqual([
      { "script:ld+json": first },
      { "script:ld+json": second },
    ]);
  });
});
