import { describe, expect, it } from "@effect/vitest";
import {
  toPersonAnchorId,
  toPersonId,
  toPersonProfileUrl,
  toPersonSlug,
  toPersonUrl,
} from "@repo/seo/jsonld/person";
import { Option } from "effect";

describe("person JSON-LD identity helpers", () => {
  it("normalizes display names with spaces, punctuation, and diacritics into deterministic slugs", () => {
    expect(toPersonSlug("Nabil Akbarazzima Fatih")).toStrictEqual(
      Option.some("nabil-akbarazzima-fatih")
    );
    expect(toPersonSlug("  René Müller-O'Brien  ")).toStrictEqual(
      Option.some("rene-muller-o-brien")
    );
    expect(toPersonSlug("   ---   ")).toStrictEqual(Option.none());
  });

  it("builds DOM anchor IDs and canonical schema.org @id URIs", () => {
    expect(toPersonAnchorId("Nur Sita Utami")).toStrictEqual(
      Option.some("person-nur-sita-utami")
    );
    expect(toPersonAnchorId("!!!")).toStrictEqual(Option.none());

    expect(toPersonId("Nabil Akbarazzima Fatih")).toStrictEqual(
      Option.some("https://nakafa.com/#person-nabil-akbarazzima-fatih")
    );
    expect(toPersonId("   ")).toStrictEqual(Option.none());
  });

  it("links localized contributor URLs to the per-person anchor and falls back cleanly", () => {
    expect(toPersonUrl("id", "Nabil Akbarazzima Fatih")).toBe(
      "https://nakafa.com/id/contributor#person-nabil-akbarazzima-fatih"
    );
    expect(toPersonUrl("en", "---")).toBe("https://nakafa.com/en/contributor");

    expect(
      toPersonProfileUrl(
        "https://nakafa.com/de/contributor",
        "Shifna Zihdatal Haq"
      )
    ).toBe("https://nakafa.com/de/contributor#person-shifna-zihdatal-haq");
    expect(toPersonProfileUrl("https://nakafa.com/de/contributor", "")).toBe(
      "https://nakafa.com/de/contributor"
    );
  });
});
