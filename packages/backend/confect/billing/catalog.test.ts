import { describe, expect, it } from "@effect/vitest";
import {
  BillingCurrency,
  billingEuroTerritoryCodes,
  billingOfferPrice,
  PolarSchoolSeatOffer,
  polarSeatPrice,
} from "@repo/backend/confect/billing/catalog";
import { schoolAccount } from "@repo/backend/confect/billing/tiers";
import { HashSet } from "effect";

describe("billing/catalog", () => {
  it("prices Pro monthly at the owner's rates in each currency", () => {
    expect(billingOfferPrice("pro.monthly", "IDR")).toBe(79_000);
    expect(billingOfferPrice("pro.monthly", "MYR")).toBe(2490);
    expect(billingOfferPrice("pro.monthly", "USD")).toBe(899);
    expect(billingOfferPrice("pro.monthly", "EUR")).toBe(899);
  });

  it("prices Polar school seats in ringgit alongside euros and dollars", () => {
    expect(billingOfferPrice("school.seat.month", "MYR")).toBe(
      schoolAccount.monthly.MYR
    );
    expect(billingOfferPrice("school.seat.year", "MYR")).toBe(
      schoolAccount.monthly.MYR * 10
    );
    expect(billingOfferPrice("school.seat.month", "USD")).toBe(100);
    expect(billingOfferPrice("school.seat.year", "USD")).toBe(1000);
    expect(billingOfferPrice("school.seat.month", "EUR")).toBe(100);
    expect(billingOfferPrice("school.seat.year", "EUR")).toBe(1000);
  });

  it("resolves every Polar seat offer to a non-zero price across all currencies with a USD fallback", () => {
    for (const offer of PolarSchoolSeatOffer.literals) {
      for (const currency of BillingCurrency.literals) {
        const priced = polarSeatPrice(offer, currency);
        expect(priced.amount).toBeGreaterThan(0);
      }
    }
    expect(polarSeatPrice("school.seat.month", "MYR")).toEqual({
      amount: 390,
      currency: "MYR",
    });
    expect(polarSeatPrice("school.seat.year", "MYR")).toEqual({
      amount: 3900,
      currency: "MYR",
    });
    expect(polarSeatPrice("school.seat.month", "IDR")).toEqual({
      amount: 100,
      currency: "USD",
    });
  });

  it("prices the Indonesian passes at 1, 3 and 12 months", () => {
    expect(billingOfferPrice("pro.pass.1", "IDR")).toBe(79_000);
    expect(billingOfferPrice("pro.pass.3", "IDR")).toBe(229_000);
    expect(billingOfferPrice("pro.pass.12", "IDR")).toBe(790_000);
  });

  it("returns null for a currency an offer is not priced in", () => {
    expect(billingOfferPrice("pro.pass.1", "USD")).toBeNull();
  });

  it("treats Germany and Ireland as euro territories and the United States as not", () => {
    expect(HashSet.has(billingEuroTerritoryCodes, "DE")).toBe(true);
    expect(HashSet.has(billingEuroTerritoryCodes, "IE")).toBe(true);
    expect(HashSet.has(billingEuroTerritoryCodes, "US")).toBe(false);
  });
});
