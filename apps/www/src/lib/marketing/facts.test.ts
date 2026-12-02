import { describe, expect, it } from "@effect/vitest";
import {
  formatStorageMegabytes,
  PRODUCT_FACTS,
  readConsumerOfferSummary,
  readSchoolTierSummary,
} from "@/lib/marketing/facts";

describe("marketing product facts", () => {
  it("derives consumer credits and locale counts from canonical packages", () => {
    expect(PRODUCT_FACTS.company.brandName).toBe("Nakafa");
    expect(PRODUCT_FACTS.company.localeCount).toBe(4);
    expect(PRODUCT_FACTS.consumer.freeDailyCredits).toBe(10);
    expect(PRODUCT_FACTS.consumer.proMonthlyCredits).toBe(1000);
    expect(PRODUCT_FACTS.consumer.ninaResponseCredits).toBe(5);
    expect(PRODUCT_FACTS.school.trialDays).toBe(30);
  });

  it("formats storage units across megabytes, gigabytes, and terabytes", () => {
    expect(formatStorageMegabytes(250)).toBe("250 MB");
    expect(formatStorageMegabytes(10_000)).toBe("10 GB");
    expect(formatStorageMegabytes(100_000)).toBe("100 GB");
    expect(formatStorageMegabytes(1_000_000)).toBe("1 TB");
  });

  it("reads consumer Pro and top-up summaries across billing currencies", () => {
    const idr = readConsumerOfferSummary("IDR");
    expect(idr.monthlyAmount).toBe(79_000);
    expect(idr.yearlyAmount).toBe(790_000);
    expect(idr.topUpAmount).toBe(59_000);
    expect(idr.monthlyFormatted).toContain("79.000");

    const usd = readConsumerOfferSummary("USD");
    expect(usd.monthlyAmount).toBe(8.99);
    expect(usd.yearlyAmount).toBe(89.9);
    expect(usd.topUpAmount).toBe(4.99);
    expect(usd.monthlyFormatted).toContain("8.99");

    const myr = readConsumerOfferSummary("MYR");
    expect(myr.monthlyAmount).toBe(24.9);
    expect(myr.topUpCredits).toBe(1000);
  });

  it("reads School tier summaries with live pricing and decimal storage labels", () => {
    const free = readSchoolTierSummary("free", "IDR");
    expect(free.accounts).toBe(20);
    expect(free.monthlyAmount).toBe(0);
    expect(free.storageLabel).toBe("250 MB");
    expect(free.creditsRenew).toBe(false);

    const pro = readSchoolTierSummary("pro", "USD");
    expect(pro.accounts).toBe(100);
    expect(pro.credits).toBe(600);
    expect(pro.monthlyAmount).toBe(109);
    expect(pro.storageLabel).toBe("10 GB");
    expect(pro.creditsRenew).toBe(true);

    const max = readSchoolTierSummary("max", "MYR");
    expect(max.accounts).toBe(500);
    expect(max.credits).toBe(3000);
    expect(max.monthlyAmount).toBe(1990);
    expect(max.storageLabel).toBe("100 GB");
  });
});
