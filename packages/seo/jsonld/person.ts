import { COMPANY_IDENTITY } from "@repo/seo/company";
import { Option } from "effect";

const COMBINING_DIACRITICS = /\p{Diacritic}/gu;
const NON_ALPHANUMERIC = /[^a-z0-9]+/gu;
const EDGE_HYPHENS = /^-+|-+$/gu;

/**
 * Normalizes a person's display name into a deterministic lowercase ASCII slug
 * suitable for URL fragments and DOM anchor identifiers.
 */
export function toPersonSlug(name: string): Option.Option<string> {
  const slug = name
    .normalize("NFKD")
    .replaceAll(COMBINING_DIACRITICS, "")
    .toLowerCase()
    .replaceAll(NON_ALPHANUMERIC, "-")
    .replaceAll(EDGE_HYPHENS, "");
  return slug === "" ? Option.none() : Option.some(slug);
}

/**
 * Builds the DOM anchor identifier (`person-<slug>`) for one person's entry on
 * the contributors page, or none when the name has no alphanumeric characters.
 */
export function toPersonAnchorId(name: string): Option.Option<string> {
  return Option.map(toPersonSlug(name), (slug) => `person-${slug}`);
}

/**
 * Builds the site-wide canonical schema.org `@id` for one person, such as
 * `https://nakafa.com/#person-nabil-akbarazzima-fatih`.
 */
export function toPersonId(name: string): Option.Option<string> {
  return Option.map(
    toPersonAnchorId(name),
    (anchor) => new URL(`#${anchor}`, COMPANY_IDENTITY.url).href
  );
}

/**
 * Appends the person's deterministic `#person-<slug>` anchor to a contributor
 * page URL when the name produces a slug, or keeps the base URL unchanged.
 */
export function toPersonProfileUrl(baseUrl: string, name: string): string {
  return Option.match(toPersonAnchorId(name), {
    onNone: () => baseUrl,
    onSome: (anchor) => new URL(`#${anchor}`, baseUrl).href,
  });
}

/**
 * Builds the localized contributor page URL anchored to one person, such as
 * `https://nakafa.com/id/contributor#person-nabil-akbarazzima-fatih`.
 */
export function toPersonUrl(locale: string, name: string): string {
  const baseUrl = new URL(`/${locale}/contributor`, COMPANY_IDENTITY.url).href;
  return toPersonProfileUrl(baseUrl, name);
}
