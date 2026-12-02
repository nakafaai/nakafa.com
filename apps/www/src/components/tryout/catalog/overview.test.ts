// @vitest-environment node

import { describe, expect, it } from "@effect/vitest";
import { Array as Arr, Record as Rec } from "effect";
import {
  buildTryoutTrackGuide,
  formatRange,
  formatSetCount,
  selectRelatedCurricula,
} from "@/components/tryout/catalog/overview";

/** Predictable translator double that echoes the key and serialized values. */
function translate(key: string, values: Record<string, number | string>) {
  const pairs = Arr.map(
    Rec.toEntries(values),
    ([name, value]) => `${name}=${value}`
  );
  return `${key}:${Arr.join(pairs, "|")}`;
}

const COUNTRY = {
  countryCode: "ID",
  publicPath: "try-out/indonesia",
  title: "Indonesia",
};

const CURRICULA = [
  {
    countryCode: "ID",
    publicPath: "curriculum/merdeka",
    title: "Kurikulum Merdeka",
  },
  {
    countryCode: "GB",
    publicPath: "curriculum/cambridge",
    title: "Cambridge International",
  },
];

describe("format helpers", () => {
  it("formats uniform and varied numeric ranges", () => {
    expect(formatRange({ max: 160, min: 160 })).toBe("160");
    expect(formatRange({ max: 40, min: 30 })).toBe("30-40");
  });

  it("marks truncated set counts with a plus sign", () => {
    expect(formatSetCount(10, false)).toBe("10");
    expect(formatSetCount(25, true)).toBe("25+");
  });
});

describe("selectRelatedCurricula", () => {
  it("prefers curricula matching the track's home country", () => {
    expect(selectRelatedCurricula(CURRICULA, "ID")).toEqual([
      { publicPath: "curriculum/merdeka", title: "Kurikulum Merdeka" },
    ]);
  });

  it("falls back to available published curricula when none match the country", () => {
    expect(selectRelatedCurricula(CURRICULA, "DE")).toEqual([
      { publicPath: "curriculum/merdeka", title: "Kurikulum Merdeka" },
      { publicPath: "curriculum/cambridge", title: "Cambridge International" },
    ]);
  });
});

describe("buildTryoutTrackGuide", () => {
  it("derives overview stats, visible subtests, links, and FAQs from multi-section sets", () => {
    const guide = buildTryoutTrackGuide(
      {
        country: COUNTRY,
        curricula: CURRICULA,
        exam: { title: "SNBT" },
        group: { title: "2027" },
        hasMoreSets: false,
        sets: [
          {
            durationSeconds: 11_700,
            entrySection: {
              questionCount: 30,
              sectionKey: "general-reasoning",
              timeLimitSeconds: 1800,
              title: "General Reasoning",
              visibility: "visible",
            },
            questionCount: 160,
            sections: [
              {
                description: "Inductive and deductive logic.",
                questionCount: 30,
                sectionKey: "general-reasoning",
                timeLimitSeconds: 1800,
                title: "General Reasoning",
                visibility: "visible",
              },
              {
                questionCount: 20,
                sectionKey: "quantitative-knowledge",
                timeLimitSeconds: 1200,
                title: "Quantitative Knowledge",
                visibility: "visible",
              },
            ],
          },
          {
            durationSeconds: 12_000,
            entrySection: {
              questionCount: 30,
              sectionKey: "general-reasoning",
              timeLimitSeconds: 1800,
              title: "General Reasoning",
              visibility: "visible",
            },
            questionCount: 165,
            sections: [],
          },
        ],
        siblings: [
          {
            publicPath: "try-out/indonesia/snbt/2027/utbk",
            title: "UTBK",
            trackKey: "utbk",
          },
          {
            publicPath: "try-out/indonesia/snbt/2027/tps",
            title: "TPS",
            trackKey: "tps",
          },
        ],
        track: {
          description: "Official SNBT 2027 UTBK practice.",
          publicPath: "try-out/indonesia/snbt/2027/utbk",
          title: "UTBK",
        },
      },
      translate
    );

    expect(guide.examName).toBe("SNBT 2027 UTBK");
    expect(guide.description).toBe("Official SNBT 2027 UTBK practice.");
    expect(guide.setCount).toBe(2);
    expect(guide.questionRange).toEqual({ max: 165, min: 160 });
    expect(guide.durationMinutesRange).toEqual({ max: 200, min: 195 });
    expect(guide.subtests).toEqual([
      {
        description: "Inductive and deductive logic.",
        minutes: 30,
        questionCount: 30,
        sectionKey: "general-reasoning",
        title: "General Reasoning",
      },
      {
        minutes: 20,
        questionCount: 20,
        sectionKey: "quantitative-knowledge",
        title: "Quantitative Knowledge",
      },
    ]);
    expect(guide.siblings).toEqual([
      {
        publicPath: "try-out/indonesia/snbt/2027/tps",
        title: "TPS",
        trackKey: "tps",
      },
    ]);
    expect(guide.curricula).toEqual([
      { publicPath: "curriculum/merdeka", title: "Kurikulum Merdeka" },
    ]);
    expect(guide.faq).toHaveLength(4);
    expect(guide.faq[1]?.answer).toContain(
      "General Reasoning, Quantitative Knowledge"
    );
  });

  it("handles single-section internal-entry sets without repeating a subtest FAQ", () => {
    const guide = buildTryoutTrackGuide(
      {
        country: COUNTRY,
        curricula: CURRICULA,
        exam: { title: "TKA" },
        group: { title: "Senior High School" },
        hasMoreSets: true,
        sets: [
          {
            durationSeconds: 3600,
            entrySection: {
              questionCount: 30,
              sectionKey: "compulsory-mathematics",
              timeLimitSeconds: 3600,
              title: "Compulsory Mathematics",
              visibility: "internal-entry",
            },
            questionCount: 30,
            sections: [],
          },
        ],
        siblings: [],
        track: {
          publicPath: "try-out/indonesia/tka/sma/compulsory-mathematics",
          title: "Compulsory Mathematics",
        },
      },
      translate
    );

    expect(guide.description).toBeUndefined();
    expect(guide.subtests).toEqual([
      {
        minutes: 60,
        questionCount: 30,
        sectionKey: "compulsory-mathematics",
        title: "Compulsory Mathematics",
      },
    ]);
    expect(guide.faq).toHaveLength(3);
    expect(guide.faq[0]?.answer).toContain("sets=1+");
  });

  it("omits ranges, subtests, and FAQs when a track has no published sets", () => {
    const guide = buildTryoutTrackGuide(
      {
        country: COUNTRY,
        curricula: [],
        exam: { title: "SNBT" },
        group: { title: "2027" },
        hasMoreSets: false,
        sets: [],
        siblings: [],
        track: {
          publicPath: "try-out/indonesia/snbt/2027/utbk",
          title: "UTBK",
        },
      },
      translate
    );

    expect(guide.setCount).toBe(0);
    expect(guide.questionRange).toBeNull();
    expect(guide.durationMinutesRange).toBeNull();
    expect(guide.subtests).toEqual([]);
    expect(guide.faq).toEqual([]);
  });
});
