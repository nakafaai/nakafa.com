import { describe, expect, it } from "@effect/vitest";
import { COMPANY_IDENTITY } from "@repo/seo/company";
import {
  FOUNDER,
  ORGANIZATION,
  ORGANIZATION_ID,
  ORGANIZATION_REFERENCE,
} from "@repo/seo/jsonld/constants";

describe("organization JSON-LD", () => {
  it("preserves every registered locality component", () => {
    expect(ORGANIZATION.address).toMatchObject({
      streetAddress: COMPANY_IDENTITY.registeredAddress.streetAddress,
      addressLocality: "Sukahati, Cibinong, Kabupaten Bogor",
      addressRegion: COMPANY_IDENTITY.registeredAddress.region,
      postalCode: COMPANY_IDENTITY.registeredAddress.postalCode,
      addressCountry: COMPANY_IDENTITY.registeredAddress.countryCode,
    });
  });

  it("derives public identity from the reviewed company record", () => {
    expect(ORGANIZATION).toMatchObject({
      name: COMPANY_IDENTITY.brandName,
      legalName: COMPANY_IDENTITY.legalName,
      url: COMPANY_IDENTITY.url,
      email: COMPANY_IDENTITY.email,
      telephone: COMPANY_IDENTITY.phone,
    });
  });

  it("describes the company's representative with a page that names them", () => {
    expect(ORGANIZATION.employee).toMatchObject({
      description:
        "Director of PT NAKAFA TEKNO KREATIF, the company that publishes Nakafa.",
      name: COMPANY_IDENTITY.representative.name,
      url: "https://nakafa.com/en/legal-notice",
    });
  });

  it("references the one canonical organization graph node", () => {
    expect(ORGANIZATION["@id"]).toBe(ORGANIZATION_ID);
    expect(ORGANIZATION_REFERENCE).toStrictEqual({ "@id": ORGANIZATION_ID });
  });

  it("links the founder entity to their canonical person @id and contributor anchor", () => {
    expect(FOUNDER).toMatchObject({
      "@id": "https://nakafa.com/#person-nabil-akbarazzima-fatih",
      "@type": "Person",
      name: "Nabil Akbarazzima Fatih",
      url: "https://nakafa.com/en/contributor#person-nabil-akbarazzima-fatih",
    });
  });
});
