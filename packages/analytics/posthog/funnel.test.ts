import { describe, expect, it } from "@effect/vitest";
import { decodeFunnelAnalyticsEvent } from "@repo/analytics/posthog/funnel";
import { Option } from "effect";

describe("analytics/posthog-funnel", () => {
  it("accepts every approved funnel event shape without PII", () => {
    expect(
      Option.isSome(
        decodeFunnelAnalyticsEvent({
          name: "marketing cta clicked",
          properties: {
            cta: "pro-upgrade",
            locale: "id",
            surface: "pricing",
          },
        })
      )
    ).toBe(true);
    expect(
      Option.isSome(
        decodeFunnelAnalyticsEvent({
          name: "checkout offer opened",
          properties: {
            currency: "MYR",
            plan: "school",
            rail: "polar",
            surface: "school-settings",
          },
        })
      )
    ).toBe(true);
    expect(
      Option.isSome(
        decodeFunnelAnalyticsEvent({
          name: "nina paywall viewed",
          properties: {
            plan: "free",
            surface: "nina-chat",
          },
        })
      )
    ).toBe(true);
    expect(
      Option.isSome(
        decodeFunnelAnalyticsEvent({
          name: "nina paywall clicked",
          properties: {
            action: "upgrade-pro",
            plan: "free",
            surface: "nina-chat",
          },
        })
      )
    ).toBe(true);
    expect(
      Option.isSome(
        decodeFunnelAnalyticsEvent({
          name: "checkout initiated",
          properties: {
            amount_minor: 79_000,
            currency: "IDR",
            plan: "pro",
            rail: "xendit",
          },
        })
      )
    ).toBe(true);
  });

  it("rejects excess properties, negative amounts, and unknown event names", () => {
    expect(
      Option.isNone(
        decodeFunnelAnalyticsEvent({
          name: "marketing cta clicked",
          properties: {
            cta: "pro-upgrade",
            email: "learner@example.com",
            locale: "en",
            surface: "pricing",
          },
        })
      )
    ).toBe(true);
    expect(
      Option.isNone(
        decodeFunnelAnalyticsEvent({
          name: "checkout initiated",
          properties: {
            amount_minor: -100,
            currency: "USD",
            plan: "pro",
            rail: "polar",
          },
        })
      )
    ).toBe(true);
    expect(
      Option.isNone(
        decodeFunnelAnalyticsEvent({
          name: "arbitrary event",
          properties: {},
        })
      )
    ).toBe(true);
  });
});
