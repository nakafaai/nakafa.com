import { describe, expect, it } from "@effect/vitest";
import { Option } from "effect";
import {
  BESPOKE_FAQ_KEYS,
  BESPOKE_PROOF_KEYS_3,
  BESPOKE_PROOF_KEYS_4,
  BESPOKE_STEP_KEYS,
  CONSUMER_FEATURE_ROUTES,
  decodeConsumerFeatureSlug,
  decodeSchoolCapabilitySlug,
  readConsumerFactsForLocale,
  readSchoolFactsForLocale,
  SCHOOL_CAPABILITY_ROUTES,
} from "@/lib/marketing/features";
import {
  CONSUMER_FEATURE_SLUGS,
  SCHOOL_CAPABILITY_SLUGS,
} from "@/lib/marketing/slugs";

describe("bespoke marketing feature helpers", () => {
  it("lists all consumer feature and School capability routes in lexical order", () => {
    expect(CONSUMER_FEATURE_SLUGS).toEqual([
      "3d-labs",
      "ai-tutor",
      "curriculum",
      "for-parents",
      "practice",
      "tryout",
    ]);
    expect(CONSUMER_FEATURE_ROUTES).toEqual([
      "/features/3d-labs",
      "/features/ai-tutor",
      "/features/curriculum",
      "/features/for-parents",
      "/features/practice",
      "/features/tryout",
    ]);
    expect(SCHOOL_CAPABILITY_SLUGS).toEqual([
      "classroom",
      "exams",
      "insight",
      "parents",
      "reports",
      "security",
    ]);
    expect(SCHOOL_CAPABILITY_ROUTES).toEqual([
      "/school/classroom",
      "/school/exams",
      "/school/insight",
      "/school/parents",
      "/school/reports",
      "/school/security",
    ]);
    expect(BESPOKE_FAQ_KEYS).toEqual(["1", "2", "3"]);
    expect(BESPOKE_STEP_KEYS).toEqual(["1", "2", "3"]);
    expect(BESPOKE_PROOF_KEYS_3).toEqual(["1", "2", "3"]);
    expect(BESPOKE_PROOF_KEYS_4).toEqual(["1", "2", "3", "4"]);
  });

  it("reads consumer facts in each locale currency from canonical constants", () => {
    const idFacts = readConsumerFactsForLocale("id");
    expect(idFacts.freeDailyCredits).toBe(10);
    expect(idFacts.proMonthlyCredits).toBe(1000);
    expect(idFacts.ninaResponseCredits).toBe(5);
    expect(idFacts.localeCount).toBe(4);
    expect(idFacts.monthlyFormatted).toContain("79.000");

    const msFacts = readConsumerFactsForLocale("ms");
    expect(msFacts.monthlyFormatted).toContain("24.90");

    const deFacts = readConsumerFactsForLocale("de");
    expect(deFacts.monthlyFormatted).toContain("8,99");

    const enFacts = readConsumerFactsForLocale("en");
    expect(enFacts.monthlyFormatted).toContain("8.99");
    expect(enFacts.yearlyFormatted).toContain("89.90");
    expect(enFacts.topUpCredits).toBe(1000);
  });

  it("reads School tier facts with real storage labels and account limits", () => {
    const idSchool = readSchoolFactsForLocale("id");
    expect(idSchool.trialDays).toBe(30);
    expect(idSchool.freeAccounts).toBe(20);
    expect(idSchool.freeStorage).toBe("250 MB");
    expect(idSchool.proAccounts).toBe(100);
    expect(idSchool.proStorage).toBe("10 GB");
    expect(idSchool.maxAccounts).toBe(500);
    expect(idSchool.maxStorage).toBe("100 GB");
    expect(idSchool.addedAccountStorage).toBe("200 MB");
    expect(idSchool.proMonthlyFormatted).toContain("1.790.000");

    const enSchool = readSchoolFactsForLocale("en");
    expect(enSchool.proMonthlyFormatted).toContain("109");
    expect(enSchool.maxMonthlyFormatted).toContain("499");
  });

  it("decodes known feature and school capability slugs and rejects unknown slugs", () => {
    for (const slug of CONSUMER_FEATURE_SLUGS) {
      expect(decodeConsumerFeatureSlug(slug)).toEqual(Option.some(slug));
    }
    expect(decodeConsumerFeatureSlug("unknown")).toEqual(Option.none());

    for (const slug of SCHOOL_CAPABILITY_SLUGS) {
      expect(decodeSchoolCapabilitySlug(slug)).toEqual(Option.some(slug));
    }
    expect(decodeSchoolCapabilitySlug("unknown")).toEqual(Option.none());
  });
});
