import { describe, expect, it } from "@effect/vitest";
import { Array as Arr, Order } from "effect";
import {
  COMPARE_SLUGS,
  CONSUMER_FEATURE_SLUGS,
  SCHOOL_CAPABILITY_SLUGS,
} from "@/lib/marketing/slugs";

describe("marketing slug registries", () => {
  it("lists consumer feature, school capability, and compare slugs in canonical lexical order", () => {
    expect(Arr.sort(CONSUMER_FEATURE_SLUGS, Order.String)).toEqual(
      CONSUMER_FEATURE_SLUGS
    );
    expect(Arr.sort(SCHOOL_CAPABILITY_SLUGS, Order.String)).toEqual(
      SCHOOL_CAPABILITY_SLUGS
    );
    expect(Arr.sort(COMPARE_SLUGS, Order.String)).toEqual(COMPARE_SLUGS);
    expect(CONSUMER_FEATURE_SLUGS).toHaveLength(6);
    expect(SCHOOL_CAPABILITY_SLUGS).toHaveLength(6);
    expect(COMPARE_SLUGS).toHaveLength(9);
  });
});
