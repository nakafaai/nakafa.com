import { COMPANY_IDENTITY } from "@repo/seo/company";
import { toPersonId, toPersonUrl } from "@repo/seo/jsonld/person";
import { COMPANY_SOCIAL_PROFILE_URLS } from "@repo/seo/profiles";
import { Array as Arr, Option } from "effect";
import type {
  EducationalOrganizationLeaf,
  IdReference,
  Person,
} from "schema-dts";

export const ORGANIZATION_ID = new URL("#organization", COMPANY_IDENTITY.url)
  .href;

export const ORGANIZATION_REFERENCE = {
  "@id": ORGANIZATION_ID,
} satisfies IdReference;

export const ORGANIZATION: EducationalOrganizationLeaf = {
  "@type": "EducationalOrganization",
  "@id": ORGANIZATION_ID,
  name: COMPANY_IDENTITY.brandName,
  legalName: COMPANY_IDENTITY.legalName,
  url: COMPANY_IDENTITY.url,
  logo: COMPANY_IDENTITY.logoUrl,
  email: COMPANY_IDENTITY.email,
  telephone: COMPANY_IDENTITY.phone,
  sameAs: COMPANY_SOCIAL_PROFILE_URLS,
  employee: {
    "@type": "Person",
    name: COMPANY_IDENTITY.representative.name,
    jobTitle: COMPANY_IDENTITY.representative.role,
    description: `${COMPANY_IDENTITY.representative.role} of ${COMPANY_IDENTITY.legalName}, the company that publishes ${COMPANY_IDENTITY.brandName}.`,
    url: new URL("/en/legal-notice", COMPANY_IDENTITY.url).href,
  },
  address: {
    "@type": "PostalAddress",
    streetAddress: COMPANY_IDENTITY.registeredAddress.streetAddress,
    addressLocality: Arr.join(
      [
        COMPANY_IDENTITY.registeredAddress.village,
        COMPANY_IDENTITY.registeredAddress.district,
        COMPANY_IDENTITY.registeredAddress.regency,
      ],
      ", "
    ),
    addressRegion: COMPANY_IDENTITY.registeredAddress.region,
    postalCode: COMPANY_IDENTITY.registeredAddress.postalCode,
    addressCountry: COMPANY_IDENTITY.registeredAddress.countryCode,
  },
  identifier: [
    {
      "@type": "PropertyValue",
      propertyID: "Indonesian company registration certificate",
      value: COMPANY_IDENTITY.incorporationCertificateNumber,
    },
    {
      "@type": "PropertyValue",
      propertyID: "Indonesian Business Identification Number",
      value: COMPANY_IDENTITY.businessIdentificationNumber,
    },
  ],
};

const FOUNDER_NAME = "Nabil Akbarazzima Fatih";

export const FOUNDER: Person = {
  "@type": "Person",
  "@id": Option.getOrThrow(toPersonId(FOUNDER_NAME)),
  name: FOUNDER_NAME,
  description: `Founder of ${COMPANY_IDENTITY.brandName}.`,
  url: toPersonUrl("en", FOUNDER_NAME),
};
