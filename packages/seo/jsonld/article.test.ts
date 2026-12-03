import { describe, expect, it } from "@effect/vitest";
import type {
  ArticleJsonLd,
  ArticleJsonLdInput,
} from "@repo/seo/jsonld/article";
import {
  ArticleJsonLdSchema,
  makeArticleJsonLd,
  makeLearningResourceNode,
} from "@repo/seo/jsonld/article";
import { JsonTextSchema } from "@repo/utilities/json";
import { Array as Arr, Schema } from "effect";

const decodeJsonLd = Schema.decodeUnknownSync(
  Schema.fromJsonString(ArticleJsonLdSchema)
);
const encodeJsonLdText = Schema.encodeUnknownSync(JsonTextSchema);

/** Reads the document like a crawler: JSON text, no undeclared properties. */
function readPublishedJsonLd(value: unknown) {
  return decodeJsonLd(encodeJsonLdText(value), {
    onExcessProperty: "error",
  });
}

const lesson = {
  authors: [{ name: "Nabil Akbarazzima Fatih" }],
  dates: { dateModified: "2026-09-23", datePublished: "2025-05-26" },
  description:
    "Gunakan rumus, grafik, dan contoh dengan pembahasan lengkap untuk merotasi titik serta kurva fungsi terhadap pusat tetap.",
  headline: "Rotasi",
  image: "/id/og/materi/matematika/transformasi-fungsi/rotasi/image.png",
  locale: "id",
  path: "/id/materi/matematika/transformasi-fungsi/rotasi",
  trails: [[{ name: "Beranda", path: "/id" }]],
} satisfies ArticleJsonLdInput;

const lessonUrl =
  "https://nakafa.com/id/materi/matematika/transformasi-fungsi/rotasi";

describe("article JSON-LD", () => {
  it("describes a lesson and ends its breadcrumb at the lesson", () => {
    expect(makeArticleJsonLd(lesson)).toStrictEqual([
      {
        "@context": "https://schema.org",
        "@type": "Article",
        url: lessonUrl,
        headline: "Rotasi",
        image:
          "https://nakafa.com/id/og/materi/matematika/transformasi-fungsi/rotasi/image.png",
        description: lesson.description,
        inLanguage: "id",
        isAccessibleForFree: true,
        license:
          "https://github.com/nakafaai/aksara/blob/main/CONTENT_LICENSE.md",
        datePublished: "2025-05-26T00:00:00.000Z",
        dateModified: "2026-09-23T00:00:00.000Z",
        author: [
          {
            "@type": "Person",
            "@id": "https://nakafa.com/#person-nabil-akbarazzima-fatih",
            name: "Nabil Akbarazzima Fatih",
            url: "https://nakafa.com/id/contributor#person-nabil-akbarazzima-fatih",
          },
        ],
        publisher: {
          "@type": "EducationalOrganization",
          "@id": "https://nakafa.com/#organization",
          name: "Nakafa",
          url: "https://nakafa.com",
        },
      },
      {
        "@context": "https://schema.org",
        "@type": "BreadcrumbList",
        itemListElement: [
          {
            "@type": "ListItem",
            position: 1,
            name: "Beranda",
            item: "https://nakafa.com/id",
          },
          {
            "@type": "ListItem",
            position: 2,
            name: "Rotasi",
            item: lessonUrl,
          },
        ],
      },
    ]);
  });

  it("publishes only the properties its contract declares", () => {
    const document = makeArticleJsonLd(lesson);

    expect(readPublishedJsonLd(document)).toStrictEqual(document);
  });

  it("numbers every ancestor before the article", () => {
    const [, breadcrumb] = makeArticleJsonLd({
      ...lesson,
      headline: "Regional Elections Turmoil",
      locale: "en",
      path: "/en/articles/politics/regional-elections-turmoil",
      trails: [
        [
          { name: "Home", path: "/en" },
          { name: "Articles", path: "/en/articles" },
          { name: "Politics", path: "/en/articles/politics" },
        ],
      ],
    });

    expect(breadcrumb.itemListElement).toStrictEqual([
      {
        "@type": "ListItem",
        position: 1,
        name: "Home",
        item: "https://nakafa.com/en",
      },
      {
        "@type": "ListItem",
        position: 2,
        name: "Articles",
        item: "https://nakafa.com/en/articles",
      },
      {
        "@type": "ListItem",
        position: 3,
        name: "Politics",
        item: "https://nakafa.com/en/articles/politics",
      },
      {
        "@type": "ListItem",
        position: 4,
        name: "Regional Elections Turmoil",
        item: "https://nakafa.com/en/articles/politics/regional-elections-turmoil",
      },
    ]);
  });

  it("names one breadcrumb for each path that reaches the page, every one ending at it", () => {
    const document = makeArticleJsonLd({
      ...lesson,
      trails: [
        [
          { name: "Beranda", path: "/id" },
          { name: "Kurikulum Merdeka", path: "/id/kurikulum/merdeka" },
        ],
        [
          { name: "Beranda", path: "/id" },
          { name: "KSSM Malaysia", path: "/id/kurikulum/kssm" },
        ],
      ],
    });
    const [, ...breadcrumbs] = readPublishedJsonLd(document);

    expect(
      Arr.map(breadcrumbs, (breadcrumb) =>
        Arr.map(breadcrumb.itemListElement, (item) => item.name)
      )
    ).toStrictEqual([
      ["Beranda", "Kurikulum Merdeka", "Rotasi"],
      ["Beranda", "KSSM Malaysia", "Rotasi"],
    ]);
  });

  it("leaves out what the content does not state", () => {
    const [article] = readPublishedJsonLd(
      makeArticleJsonLd({
        ...lesson,
        authors: [],
        dates: { datePublished: "2025-05-26" },
        description: undefined,
      })
    );

    expect(article).not.toHaveProperty("dateModified");
    expect(article).not.toHaveProperty("description");
  });

  it("names the organization as the author of a page that names no person", () => {
    const [article] = makeArticleJsonLd({ ...lesson, authors: [] });

    expect(article.author).toStrictEqual([article.publisher]);
  });

  it("gives every author a node of their own with per-person anchors and falls back when a name has no slug", () => {
    const [article] = readPublishedJsonLd(
      makeArticleJsonLd({
        ...lesson,
        authors: [
          { name: "Nabil Akbarazzima Fatih" },
          { name: "Nur Sita Utami" },
          { name: "---" },
        ],
      })
    );

    expect(article.author).toStrictEqual([
      {
        "@type": "Person",
        "@id": "https://nakafa.com/#person-nabil-akbarazzima-fatih",
        name: "Nabil Akbarazzima Fatih",
        url: "https://nakafa.com/id/contributor#person-nabil-akbarazzima-fatih",
      },
      {
        "@type": "Person",
        "@id": "https://nakafa.com/#person-nur-sita-utami",
        name: "Nur Sita Utami",
        url: "https://nakafa.com/id/contributor#person-nur-sita-utami",
      },
      {
        "@type": "Person",
        name: "---",
        url: "https://nakafa.com/id/contributor",
      },
    ]);
  });

  it("emits ScholarlyArticle with normalized citations and drops invalid URLs or blank titles", () => {
    const document = makeArticleJsonLd({
      ...lesson,
      citations: [
        {
          authors: "  Shifna Zihdatal Haq  ",
          publication: "Journal of Political Studies",
          title: "  Dynastic Politics and Asian Values  ",
          url: "https://doi.org/10.1000/xyz123",
          year: 2024,
        },
        {
          title: "Book Without URL",
          url: "ftp://invalid.example.com/file",
        },
        {
          title: "Malformed URL Entry",
          url: "not-a-url",
        },
        {
          title: "   ",
        },
      ],
    });
    const [article] = readPublishedJsonLd(document);

    expect(article["@type"]).toBe("ScholarlyArticle");
    expect(article.citation).toStrictEqual([
      {
        "@type": "CreativeWork",
        author: "Shifna Zihdatal Haq",
        datePublished: "2024",
        isPartOf: "Journal of Political Studies",
        name: "Dynastic Politics and Asian Values",
        url: "https://doi.org/10.1000/xyz123",
      },
      {
        "@type": "CreativeWork",
        name: "Book Without URL",
      },
      {
        "@type": "CreativeWork",
        name: "Malformed URL Entry",
      },
    ]);
  });

  it("stays Article when citations are empty or all blank", () => {
    const [article] = readPublishedJsonLd(
      makeArticleJsonLd({ ...lesson, citations: [{ title: "  " }] })
    );

    expect(article["@type"]).toBe("Article");
    expect(article).not.toHaveProperty("citation");
  });

  it.each<
    readonly [string, (document: ArticleJsonLd) => readonly unknown[], string]
  >([
    [
      "a type Google no longer documents",
      ([article, breadcrumb]) => [
        { ...article, "@type": "LearningResource" },
        breadcrumb,
      ],
      'Expected "Article" | "ScholarlyArticle"',
    ],
    [
      "an undeclared property",
      ([article, breadcrumb]) => [
        { ...article, educationalLevel: "Transformasi Fungsi" },
        breadcrumb,
      ],
      "Expected no excess property",
    ],
    [
      "a URL outside the Nakafa origin",
      ([article, breadcrumb]) => [
        { ...article, url: "https://example.com/rotasi" },
        breadcrumb,
      ],
      "Expected an absolute URL on the Nakafa origin.",
    ],
    [
      "text with surrounding whitespace",
      ([article, breadcrumb]) => [
        { ...article, headline: " Rotasi" },
        breadcrumb,
      ],
      "Expected a string with no leading or trailing whitespace",
    ],
    [
      "a modification date before publication",
      ([article, breadcrumb]) => [
        { ...article, dateModified: "2025-05-01T00:00:00.000Z" },
        breadcrumb,
      ],
      "Expected dateModified to be later than datePublished.",
    ],
    [
      "a date without its time",
      ([article, breadcrumb]) => [
        { ...article, datePublished: "2025-05-26" },
        breadcrumb,
      ],
      "Expected a string matching the RegExp",
    ],
    [
      "a breadcrumb that skips a position",
      ([article, breadcrumb]) => [
        article,
        {
          ...breadcrumb,
          itemListElement: Arr.map(breadcrumb.itemListElement, (item) => ({
            ...item,
            position: item.position + 1,
          })),
        },
      ],
      "Expected breadcrumb positions to count from 1.",
    ],
    [
      "a one-item breadcrumb",
      ([article, breadcrumb]) => [
        article,
        {
          ...breadcrumb,
          itemListElement: Arr.map(
            Arr.takeRight(breadcrumb.itemListElement, 1),
            (item) => ({ ...item, position: 1 })
          ),
        },
      ],
      "Expected a value with a length of at least 2",
    ],
    [
      "a breadcrumb that ends at another page",
      ([article, breadcrumb]) => [
        article,
        {
          ...breadcrumb,
          itemListElement: Arr.map(breadcrumb.itemListElement, (item) => ({
            ...item,
            item: "https://nakafa.com/id",
          })),
        },
      ],
      "Expected the breadcrumb to end at the article URL.",
    ],
    [
      "a second breadcrumb that ends at another page",
      ([article, breadcrumb]) => [
        article,
        breadcrumb,
        {
          ...breadcrumb,
          itemListElement: Arr.map(breadcrumb.itemListElement, (item) => ({
            ...item,
            item: "https://nakafa.com/id",
          })),
        },
      ],
      "Expected the breadcrumb to end at the article URL.",
    ],
  ])("rejects %s", (_, corrupt, message) => {
    expect(() =>
      readPublishedJsonLd(corrupt(makeArticleJsonLd(lesson)))
    ).toThrow(message);
  });
});

describe("makeLearningResourceNode", () => {
  it("names the lesson, its authors, its dates and its license at the article's address", () => {
    expect(makeLearningResourceNode(lesson, [], [])).toMatchObject({
      "@type": "LearningResource",
      author: [
        {
          "@type": "Person",
          "@id": "https://nakafa.com/#person-nabil-akbarazzima-fatih",
          name: "Nabil Akbarazzima Fatih",
          url: "https://nakafa.com/id/contributor#person-nabil-akbarazzima-fatih",
        },
      ],
      dateModified: "2026-09-23T00:00:00.000Z",
      datePublished: "2025-05-26T00:00:00.000Z",
      description: lesson.description,
      inLanguage: "id",
      isAccessibleForFree: true,
      learningResourceType: "lesson",
      license:
        "https://github.com/nakafaai/aksara/blob/main/CONTENT_LICENSE.md",
      name: "Rotasi",
      provider: { "@id": "https://nakafa.com/#organization" },
    });
  });

  it("leaves out what the lesson does not state", () => {
    const { description: _description, ...undescribed } = lesson;
    const node = makeLearningResourceNode(
      {
        ...undescribed,
        dates: { datePublished: "2025-05-26" },
      },
      [],
      []
    );

    expect(node).not.toHaveProperty("description");
    expect(node).not.toHaveProperty("dateModified");
    expect(node).not.toHaveProperty("educationalAlignment");
    expect(node).not.toHaveProperty("educationalLevel");
    expect(node).not.toHaveProperty("about");
  });

  it("names each curriculum place that the lesson teaches, with its address", () => {
    const node = makeLearningResourceNode(
      lesson,
      [
        {
          framework: "Kurikulum Merdeka",
          path: "/id/kurikulum/merdeka/kelas-11/fisika#kinematika",
          target: "Kinematika",
        },
      ],
      []
    );

    expect(node.educationalAlignment).toStrictEqual([
      {
        "@type": "AlignmentObject",
        alignmentType: "teaches",
        educationalFramework: "Kurikulum Merdeka",
        targetName: "Kinematika",
        targetUrl:
          "https://nakafa.com/id/kurikulum/merdeka/kelas-11/fisika#kinematika",
      },
    ]);
  });

  it("names each level its curricula place it at, once, and the topic it is about", () => {
    const node = makeLearningResourceNode(
      lesson,
      [
        {
          framework: "Kurikulum Merdeka",
          level: "Kelas 11",
          path: "/id/kurikulum/merdeka/kelas-11/fisika#kinematika",
          target: "Kinematika",
        },
        {
          framework: "Kurikulum 2013",
          level: "Kelas 11",
          path: "/id/kurikulum/k13/kelas-11/fisika#kinematika",
          target: "Kinematika",
        },
        {
          framework: "Cambridge International",
          path: "/id/kurikulum/cambridge-international/physics#kinematics",
          target: "Kinematics",
        },
      ],
      ["Transformasi Geometri", "Transformasi Geometri"]
    );

    expect(node).toMatchObject({
      about: [{ "@type": "Thing", name: "Transformasi Geometri" }],
      educationalLevel: ["Kelas 11"],
      headline: "Rotasi",
    });
  });
});
