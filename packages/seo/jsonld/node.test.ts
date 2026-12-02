import { describe, expect, it } from "@effect/vitest";
import { COMPANY_IDENTITY, COMPANY_SERVICE_COUNTRIES } from "@repo/seo/company";
import { FOUNDER, ORGANIZATION_ID } from "@repo/seo/jsonld/constants";
import {
  makeBreadcrumbNodes,
  makeCollectionPageNode,
  makeContributorsNode,
  makeCourseNode,
  makeEducationalOrganizationNode,
  makeFaqPageNode,
  makeItemListNode,
  makePlanNode,
  makePracticeTestNode,
  makeSoftwareApplicationNode,
  makeSurahNode,
  makeWebsiteNode,
} from "@repo/seo/jsonld/node";

describe("makeEducationalOrganizationNode", () => {
  it("describes the site as an educational organization that names its founder", () => {
    const node = makeEducationalOrganizationNode({
      alternateName: "Nakafa",
      description: "Free learning for every student",
      knowsAbout: ["Matematika", "Fisika"],
    });

    expect(node).toMatchObject({
      "@context": "https://schema.org",
      "@id": ORGANIZATION_ID,
      "@type": "EducationalOrganization",
      alternateName: "Nakafa",
      areaServed: [...COMPANY_SERVICE_COUNTRIES],
      description: "Free learning for every student",
      founder: FOUNDER,
      image: COMPANY_IDENTITY.logoUrl,
    });
    expect(node).toMatchObject({ knowsAbout: ["Matematika", "Fisika"] });
  });
});

describe("makeBreadcrumbNodes", () => {
  it("returns no node for an empty hierarchy", () => {
    expect(makeBreadcrumbNodes([])).toEqual([]);
  });

  it("returns one BreadcrumbList node that carries every item", () => {
    const items = [
      {
        "@type": "ListItem" as const,
        item: "https://nakafa.com/en",
        name: "Home",
        position: 1,
      },
    ];

    expect(makeBreadcrumbNodes(items)).toEqual([
      {
        "@context": "https://schema.org",
        "@type": "BreadcrumbList",
        itemListElement: items,
      },
    ]);
  });
});

describe("makeCollectionPageNode", () => {
  const input = {
    description: "Articles",
    items: [
      {
        name: "Algebra",
        url: "https://nakafa.com/en/articles/math/algebra",
      },
    ],
    name: "Mathematics",
    url: "https://nakafa.com/en/articles/math",
  };

  it("lists every item as a WebPage part", () => {
    const node = makeCollectionPageNode(input);

    expect(node["@type"]).toBe("CollectionPage");
    expect(node.hasPart).toEqual([
      {
        "@type": "WebPage",
        name: "Algebra",
        url: "https://nakafa.com/en/articles/math/algebra",
      },
    ]);
    expect(node).not.toHaveProperty("datePublished");
  });

  it("names the date that the collection was published, when it has one", () => {
    expect(
      makeCollectionPageNode({ ...input, datePublished: "2026-10-01" })
    ).toMatchObject({ datePublished: "2026-10-01" });
  });
});

describe("makeItemListNode", () => {
  it("lists every entry in 1-based canonical order with optional descriptions", () => {
    const node = makeItemListNode({
      description: "Study Circle in Mathematics across 2 lessons.",
      inLanguage: "en",
      items: [
        {
          description: "Understand arcs and chords.",
          name: "Circle Basics",
          url: "https://nakafa.com/en/subjects/mathematics/circle/basics",
        },
        {
          name: "Tangent Lines",
          url: "https://nakafa.com/en/subjects/mathematics/circle/tangents",
        },
      ],
      name: "Circle",
      url: "https://nakafa.com/en/subjects/mathematics/circle",
    });

    expect(node).toStrictEqual({
      "@context": "https://schema.org",
      "@type": "ItemList",
      description: "Study Circle in Mathematics across 2 lessons.",
      inLanguage: "en",
      itemListElement: [
        {
          "@type": "ListItem",
          description: "Understand arcs and chords.",
          name: "Circle Basics",
          position: 1,
          url: "https://nakafa.com/en/subjects/mathematics/circle/basics",
        },
        {
          "@type": "ListItem",
          name: "Tangent Lines",
          position: 2,
          url: "https://nakafa.com/en/subjects/mathematics/circle/tangents",
        },
      ],
      name: "Circle",
      numberOfItems: 2,
      url: "https://nakafa.com/en/subjects/mathematics/circle",
    });
  });
});

describe("makeSurahNode", () => {
  it("describes one surah as a free chapter of the book, with no page count", () => {
    const node = makeSurahNode({
      bookName: "Quran",
      bookUrl: "https://nakafa.com/en/quran",
      description: "Read Surah Al-Fatihah with 7 verses.",
      inLanguage: "en",
      meaning: "The Opening",
      name: "Al-Fatihah",
      position: 1,
      url: "https://nakafa.com/en/quran/1",
    });

    expect(node).toMatchObject({
      "@type": "Chapter",
      alternateName: "The Opening",
      isAccessibleForFree: true,
      isPartOf: {
        "@type": "Book",
        name: "Quran",
        url: "https://nakafa.com/en/quran",
      },
      position: 1,
    });
    expect(node).not.toHaveProperty("numberOfPages");
  });
});

describe("makeContributorsNode", () => {
  it("lists each person in order, linking their canonical @id, profile anchor, and social profiles", () => {
    const node = makeContributorsNode({
      description: "The people who build Nakafa.",
      inLanguage: "en",
      name: "Contributor",
      people: [
        {
          name: "Nabil Akbarazzima Fatih",
          profiles: ["https://github.com/nabilfatih"],
          username: "nabilfatih",
        },
        { name: "Nur Sita Utami", profiles: [], username: "utamisita" },
        { name: "---", profiles: [], username: "fallback" },
      ],
      url: "https://nakafa.com/en/contributor",
    });

    expect(node.mainEntity.itemListElement).toStrictEqual([
      {
        "@type": "ListItem",
        item: {
          "@type": "Person",
          "@id": "https://nakafa.com/#person-nabil-akbarazzima-fatih",
          name: "Nabil Akbarazzima Fatih",
          url: "https://nakafa.com/en/contributor#person-nabil-akbarazzima-fatih",
          sameAs: ["https://github.com/nabilfatih"],
        },
        position: 1,
      },
      {
        "@type": "ListItem",
        item: {
          "@type": "Person",
          "@id": "https://nakafa.com/#person-nur-sita-utami",
          name: "Nur Sita Utami",
          url: "https://nakafa.com/en/contributor#person-nur-sita-utami",
        },
        position: 2,
      },
      {
        "@type": "ListItem",
        item: {
          "@type": "Person",
          "@id": "https://nakafa.com/#person-fallback",
          name: "---",
          url: "https://nakafa.com/en/contributor",
        },
        position: 3,
      },
    ]);
  });
});

describe("makePlanNode", () => {
  it("offers the plan as the organization's service in each currency, by the month and before tax", () => {
    const node = makePlanNode({
      description: "Compare the plans.",
      image: "https://nakafa.com/og.png",
      name: "Nakafa Pro",
      offers: [
        { amount: 79_000, currency: "IDR" },
        { amount: 8.99, currency: "USD" },
      ],
      url: "https://nakafa.com/en/pricing",
    });

    expect(node).toMatchObject({
      "@type": "Service",
      brand: { name: "Nakafa" },
      name: "Nakafa Pro",
      provider: { "@id": "https://nakafa.com/#organization" },
    });
    expect(node.offers).toHaveLength(2);
    expect(node.offers[0]).toMatchObject({
      price: 79_000,
      priceCurrency: "IDR",
      priceSpecification: { unitCode: "MON", valueAddedTaxIncluded: false },
      url: "https://nakafa.com/en/pricing",
    });
  });
});

describe("makeFaqPageNode", () => {
  it("returns one FAQPage node whose questions carry their answers in order", () => {
    expect(
      makeFaqPageNode({
        inLanguage: "en",
        items: [
          {
            answer: "Start with arithmetic.",
            question: "How do I learn math?",
          },
          { answer: "Yes, it is free.", question: "Is it free?" },
        ],
        url: "https://nakafa.com/en",
      })
    ).toEqual({
      "@context": "https://schema.org",
      "@type": "FAQPage",
      inLanguage: "en",
      mainEntity: [
        {
          "@type": "Question",
          acceptedAnswer: {
            "@type": "Answer",
            text: "Start with arithmetic.",
          },
          name: "How do I learn math?",
        },
        {
          "@type": "Question",
          acceptedAnswer: { "@type": "Answer", text: "Yes, it is free." },
          name: "Is it free?",
        },
      ],
      url: "https://nakafa.com/en",
    });
  });
});

describe("makeWebsiteNode", () => {
  it("describes the site with the search action of its search page, in the locale of the page", () => {
    const node = makeWebsiteNode({
      alternateName: "Nakafa: Free Lessons",
      description: "Free learning for every student",
      locale: "en",
    });

    expect(node).toMatchObject({
      "@context": "https://schema.org",
      "@id": new URL("#website", COMPANY_IDENTITY.url).href,
      "@type": "WebSite",
      alternateName: "Nakafa: Free Lessons",
      description: "Free learning for every student",
      inLanguage: "en",
      maintainer: { "@id": ORGANIZATION_ID },
      potentialAction: {
        "@type": "SearchAction",
        target: {
          "@type": "EntryPoint",
          urlTemplate: `${COMPANY_IDENTITY.url}/en/search?q={search_term_string}`,
        },
        "query-input": "required name=search_term_string",
      },
      publisher: { "@id": ORGANIZATION_ID },
      url: COMPANY_IDENTITY.url,
    });
  });
});

describe("makePracticeTestNode", () => {
  it("names a try-out set as a free practice test for its exam, with the time it allows and no answer", () => {
    const node = makePracticeTestNode({
      description: "Seven sections at the real exam's bar.",
      exam: "SNBT 2027 UTBK",
      inLanguage: "id",
      name: "Try Out SNBT 2027 UTBK Set 1 Gratis",
      timeLimitSeconds: 11_700,
      url: "https://nakafa.com/id/try-out/indonesia/snbt/2027/utbk/set-1",
    });

    expect(node).toStrictEqual({
      "@context": "https://schema.org",
      "@type": "LearningResource",
      about: { "@type": "Thing", name: "SNBT 2027 UTBK" },
      description: "Seven sections at the real exam's bar.",
      educationalUse: "assessment",
      inLanguage: "id",
      isAccessibleForFree: true,
      learningResourceType: "practice test",
      name: "Try Out SNBT 2027 UTBK Set 1 Gratis",
      provider: { "@id": "https://nakafa.com/#organization" },
      timeRequired: "PT195M",
      url: "https://nakafa.com/id/try-out/indonesia/snbt/2027/utbk/set-1",
    });
  });
});

describe("makeCourseNode", () => {
  it("describes a free curriculum course with optional level and learning parts", () => {
    const rich = makeCourseNode({
      description: "Kurikulum Merdeka Matematika Kelas 12",
      educationalLevel: "Kelas 12",
      inLanguage: "id",
      name: "Matematika Kelas 12",
      parts: [
        {
          name: "Transformasi Fungsi",
          url: "https://nakafa.com/id/materi/matematika/transformasi-fungsi/rotasi",
        },
      ],
      url: "https://nakafa.com/id/kurikulum/merdeka/kelas-12/matematika",
    });

    expect(rich).toStrictEqual({
      "@context": "https://schema.org",
      "@type": "Course",
      description: "Kurikulum Merdeka Matematika Kelas 12",
      educationalLevel: "Kelas 12",
      hasPart: [
        {
          "@type": "LearningResource",
          name: "Transformasi Fungsi",
          url: "https://nakafa.com/id/materi/matematika/transformasi-fungsi/rotasi",
        },
      ],
      inLanguage: "id",
      isAccessibleForFree: true,
      name: "Matematika Kelas 12",
      provider: { "@id": ORGANIZATION_ID },
      url: "https://nakafa.com/id/kurikulum/merdeka/kelas-12/matematika",
    });

    const minimal = makeCourseNode({
      description: "Cambridge International",
      inLanguage: "en",
      name: "Cambridge International",
      parts: [],
      url: "https://nakafa.com/en/curriculum/cambridge-international",
    });
    expect(minimal).not.toHaveProperty("educationalLevel");
    expect(minimal).not.toHaveProperty("hasPart");
  });
});

describe("makeSoftwareApplicationNode", () => {
  it("describes Nakafa as a web educational application with multi-currency offers", () => {
    const node = makeSoftwareApplicationNode({
      description: "Free interactive learning platform and AI study tutor.",
      inLanguage: "en",
      isAccessibleForFree: true,
      name: "Nakafa",
      offers: [
        { amount: 0, currency: "USD" },
        { amount: 8.99, currency: "USD" },
      ],
      url: "https://nakafa.com/en",
    });

    expect(node).toStrictEqual({
      "@context": "https://schema.org",
      "@type": "SoftwareApplication",
      applicationCategory: "EducationalApplication",
      description: "Free interactive learning platform and AI study tutor.",
      inLanguage: "en",
      isAccessibleForFree: true,
      name: "Nakafa",
      offers: [
        {
          "@type": "Offer",
          availability: "https://schema.org/InStock",
          price: 0,
          priceCurrency: "USD",
          url: "https://nakafa.com/en",
        },
        {
          "@type": "Offer",
          availability: "https://schema.org/InStock",
          price: 8.99,
          priceCurrency: "USD",
          url: "https://nakafa.com/en",
        },
      ],
      operatingSystem: "Web",
      publisher: { "@id": ORGANIZATION_ID },
      url: "https://nakafa.com/en",
    });
  });
});
