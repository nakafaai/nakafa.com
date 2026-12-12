import { describe, expect, it } from "@effect/vitest";
import { isTryoutHubPath } from "@/lib/tryout/listing";

describe("isTryoutHubPath", () => {
  it("names a country and a group as hubs", () => {
    expect(isTryoutHubPath("try-out/indonesia")).toBe(true);
    expect(isTryoutHubPath("try-out/indonesia/tka/senior-high-school")).toBe(
      true
    );
  });

  it("keeps a track, which holds its sets, out of the hubs", () => {
    expect(isTryoutHubPath("try-out/indonesia/snbt/2027/utbk")).toBe(false);
  });
});
