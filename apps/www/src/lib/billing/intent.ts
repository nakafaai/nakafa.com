import { Option, Schema } from "effect";

/** The allowlisted checkout intents that `/pricing` resumes after sign-in. */
export const CheckoutIntent = Schema.Literals(["pro"]);

/** The internal pricing destination that resumes Pro checkout after sign-in and onboarding. */
export const PRICING_PRO_INTENT_PATH = "/pricing?checkout=pro";

/** Reads an allowlisted `checkout` intent from a URL search string, or none for absent or unknown values. */
export function readCheckoutIntent(
  search: string
): Option.Option<typeof CheckoutIntent.Type> {
  const value = new URLSearchParams(search).get("checkout");
  return value !== null && Schema.is(CheckoutIntent)(value)
    ? Option.some(value)
    : Option.none();
}

/** Removes the `checkout` query parameter from a browser URL so back navigation or reload does not reopen checkout. */
export function stripCheckoutIntent(href: string): string {
  const url = new URL(href);
  url.searchParams.delete("checkout");
  return `${url.pathname}${url.search}${url.hash}`;
}
