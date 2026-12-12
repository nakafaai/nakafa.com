import { describe, expect, it } from "@effect/vitest";
import { contributors, readLessonReviewers } from "@/lib/data/contributor";

/** One reviewer of physics lessons, and one contributor who reviews nothing. */
const PEOPLE = [
  {
    name: "Ada Physics",
    reviews: ["physics"],
    type: "official" as const,
    username: "ada",
  },
  { name: "Bo Writer", type: "community" as const, username: "bo" },
];

describe("readLessonReviewers", () => {
  it("names the contributors who review the subject a lesson's key names", () => {
    expect(
      readLessonReviewers(PEOPLE, "lesson.physics.vector-notation")
    ).toEqual([{ name: "Ada Physics" }]);
    expect(readLessonReviewers(PEOPLE, "lesson.biology.cell")).toEqual([]);
  });

  it("names no reviewer for a key that names no subject", () => {
    expect(readLessonReviewers(PEOPLE, "lesson")).toEqual([]);
  });

  it("claims no review the contributors have not taken on", () => {
    expect(
      readLessonReviewers(contributors, "lesson.mathematics.circle")
    ).toEqual([]);
  });
});
