import { describe, expect, it } from "@effect/vitest";
import { Option } from "effect";
import {
  PRICING_PRO_INTENT_PATH,
  readCheckoutIntent,
  stripCheckoutIntent,
} from "@/lib/billing/intent";

describe("billing/intent", () => {
  it("reads only the allowlisted checkout intent from query strings", () => {
    expect(readCheckoutIntent("?checkout=pro")).toEqual(Option.some("pro"));
    expect(readCheckoutIntent("?utm_source=google&checkout=pro")).toEqual(
      Option.some("pro")
    );
    expect(readCheckoutIntent("")).toEqual(Option.none());
    expect(readCheckoutIntent("?checkout=enterprise")).toEqual(Option.none());
    expect(readCheckoutIntent("?checkout=https://evil.example")).toEqual(
      Option.none()
    );
    expect(readCheckoutIntent("?plan=pro")).toEqual(Option.none());
  });

  it("strips only the checkout parameter while preserving path, other query params, and hash", () => {
    expect(
      stripCheckoutIntent(`https://nakafa.com/id${PRICING_PRO_INTENT_PATH}`)
    ).toBe("/id/pricing");
    expect(
      stripCheckoutIntent(
        "https://nakafa.com/en/pricing?utm_source=x&checkout=pro#plans"
      )
    ).toBe("/en/pricing?utm_source=x#plans");
  });
});
