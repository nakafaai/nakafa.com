import { describe, expect, it } from "@effect/vitest";
import { Array as Arr, Option, Order } from "effect";
import {
  COMPARE_FIT_KEYS,
  COMPARE_MATRIX_KEYS,
  COMPARE_ROUTES,
  decodeCompareSlug,
  readCompareProfile,
} from "@/lib/marketing/compare";
import { COMPARE_SLUGS } from "@/lib/marketing/slugs";

describe("marketing comparison profiles", () => {
  it("lists all nine comparison slugs and routes in canonical lexical order", () => {
    expect(COMPARE_SLUGS).toEqual([
      "nakafa-school-vs-google-classroom",
      "nakafa-school-vs-quizizz",
      "nakafa-vs-brilliant",
      "nakafa-vs-cerebrum",
      "nakafa-vs-colearn",
      "nakafa-vs-khan-academy",
      "nakafa-vs-pahamify",
      "nakafa-vs-quipper",
      "nakafa-vs-ruangguru",
    ]);
    expect(Arr.sort(COMPARE_SLUGS, Order.String)).toEqual(COMPARE_SLUGS);
    expect(COMPARE_ROUTES).toEqual([
      "/compare/nakafa-school-vs-google-classroom",
      "/compare/nakafa-school-vs-quizizz",
      "/compare/nakafa-vs-brilliant",
      "/compare/nakafa-vs-cerebrum",
      "/compare/nakafa-vs-colearn",
      "/compare/nakafa-vs-khan-academy",
      "/compare/nakafa-vs-pahamify",
      "/compare/nakafa-vs-quipper",
      "/compare/nakafa-vs-ruangguru",
    ]);
    expect(COMPARE_MATRIX_KEYS).toEqual(["1", "2", "3", "4", "5"]);
    expect(COMPARE_FIT_KEYS).toEqual(["1", "2", "3"]);
  });

  it("decodes known comparison slugs and rejects unknown ones", () => {
    for (const slug of COMPARE_SLUGS) {
      expect(decodeCompareSlug(slug)).toEqual(Option.some(slug));
    }
    expect(decodeCompareSlug("unknown-competitor")).toEqual(Option.none());
    expect(decodeCompareSlug("")).toEqual(Option.none());
  });

  it("maps each comparison to its category, live widgets, school flag, and destinations", () => {
    const classroom = readCompareProfile("nakafa-school-vs-google-classroom");
    expect(classroom).toEqual({
      category: "school",
      competitor: "Google Classroom",
      primaryDestination: "school-new",
      secondaryDestination: "school-pricing",
      slug: "nakafa-school-vs-google-classroom",
      usesSchoolWidgets: true,
      widgets: ["school-forum", "school-exams"],
    });

    const quizizz = readCompareProfile("nakafa-school-vs-quizizz");
    expect(quizizz.category).toBe("school");
    expect(quizizz.widgets).toEqual(["school-exams", "school-player"]);
    expect(quizizz.usesSchoolWidgets).toBe(true);

    const quipper = readCompareProfile("nakafa-vs-quipper");
    expect(quipper.category).toBe("consumer");
    expect(quipper.widgets).toEqual(["home-tryout", "school-exams"]);
    expect(quipper.usesSchoolWidgets).toBe(true);
    expect(quipper.secondaryDestination).toBe("school");

    const brilliant = readCompareProfile("nakafa-vs-brilliant");
    expect(brilliant.category).toBe("consumer");
    expect(brilliant.widgets).toEqual(["home-lesson"]);
    expect(brilliant.usesSchoolWidgets).toBe(false);

    for (const slug of COMPARE_SLUGS) {
      const profile = readCompareProfile(slug);
      expect(profile.competitor.length).toBeGreaterThan(0);
      expect(profile.widgets.length).toBeGreaterThan(0);
    }
  });
});
