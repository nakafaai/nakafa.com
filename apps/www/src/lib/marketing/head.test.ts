import { describe, expect, it } from "@effect/vitest";
import { Array as Arr } from "effect";
import {
  createComparePageHead,
  createFeaturePageHead,
  createSchoolCapabilityHead,
} from "@/lib/marketing/head";

const SAMPLE_FAQS = [
  {
    answer: "Interactive 3D STEM labs run in the browser.",
    question: "How do labs run?",
  },
];

describe("bespoke marketing head builders", () => {
  it("builds canonical, breadcrumb, and FAQ head entries for consumer feature pages", () => {
    const head = createFeaturePageHead("en", "3d-labs", {
      breadcrumb: { home: "Home", page: "3D Labs" },
      description: "Explore interactive 3D STEM labs on Nakafa.",
      faqs: SAMPLE_FAQS,
      title: "Interactive 3D STEM Labs",
    });

    expect(head.links).toContainEqual({
      href: "https://nakafa.com/en/features/3d-labs",
      rel: "canonical",
    });
    const jsonLdNodes = Arr.filter(
      head.meta,
      (entry) => "script:ld+json" in entry
    );
    expect(jsonLdNodes.length).toBeGreaterThanOrEqual(2);
  });

  it("builds School capability head entries with School breadcrumbs and paid plan offers", () => {
    const head = createSchoolCapabilityHead("id", "exams", {
      breadcrumb: { home: "Beranda", page: "Ujian", school: "Sekolah" },
      description: "Jalankan ujian digital sekolah dengan Nakafa School.",
      faqs: SAMPLE_FAQS,
      title: "Ujian Digital Sekolah",
    });

    expect(head.links).toContainEqual({
      href: "https://nakafa.com/id/school/exams",
      rel: "canonical",
    });
    const jsonLdNodes = Arr.filter(
      head.meta,
      (entry) => "script:ld+json" in entry
    );
    expect(jsonLdNodes.length).toBeGreaterThanOrEqual(4);
  });

  it("builds consumer and school comparison heads with matching breadcrumb depth and offers", () => {
    const consumer = createComparePageHead("en", {
      breadcrumb: {
        home: "Home",
        page: "Nakafa vs Brilliant",
        school: "School",
      },
      description: "Compare Nakafa and Brilliant.",
      faqs: SAMPLE_FAQS,
      profile: { category: "consumer", slug: "nakafa-vs-brilliant" },
      title: "Nakafa vs Brilliant",
    });
    const school = createComparePageHead("en", {
      breadcrumb: {
        home: "Home",
        page: "Nakafa School vs Quizizz",
        school: "School",
      },
      description: "Compare Nakafa School and Quizizz.",
      faqs: SAMPLE_FAQS,
      profile: { category: "school", slug: "nakafa-school-vs-quizizz" },
      title: "Nakafa School vs Quizizz",
    });

    expect(consumer.links).toContainEqual({
      href: "https://nakafa.com/en/compare/nakafa-vs-brilliant",
      rel: "canonical",
    });
    expect(school.links).toContainEqual({
      href: "https://nakafa.com/en/compare/nakafa-school-vs-quizizz",
      rel: "canonical",
    });
    const consumerJsonLd = Arr.filter(
      consumer.meta,
      (entry) => "script:ld+json" in entry
    );
    const schoolJsonLd = Arr.filter(
      school.meta,
      (entry) => "script:ld+json" in entry
    );
    expect(schoolJsonLd.length).toBeGreaterThan(consumerJsonLd.length);
  });
});
