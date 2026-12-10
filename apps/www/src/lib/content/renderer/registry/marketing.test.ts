// @vitest-environment node

import { describe, expect, it } from "@effect/vitest";
import { MARKETING_VISUAL_NAMES } from "@nakafa/aksara-contracts/visual/marketing";
import { NINA_ACTS } from "@nakafa/aksara-contracts/visual/nina";
import { ActSchema } from "@repo/mascot/nina/act";
import { Array as Arr, Order } from "effect";
import { marketingRenderers } from "@/lib/content/renderer/registry/marketing";

describe("marketing renderer registry", () => {
  it("registers every marketing Visual Catalog component from Aksara contracts", () => {
    expect(
      Arr.sort(
        Arr.map(marketingRenderers, ({ name }) => name),
        Order.String
      )
    ).toEqual(Arr.sort(MARKETING_VISUAL_NAMES, Order.String));
  });

  it("keeps Aksara contract Nina acts in exact parity with the mascot registry", () => {
    expect(Arr.sort(NINA_ACTS, Order.String)).toEqual(
      Arr.sort(ActSchema.literals, Order.String)
    );
  });
});
