import { readCookie } from "@repo/internationalization/src/cookie";
import {
  decodeLocale,
  LOCALE_COOKIE,
} from "@repo/internationalization/src/locale";
import { negotiateLocale } from "@repo/internationalization/src/negotiate";
import {
  isSharedPath,
  toPublicPath,
} from "@repo/internationalization/src/rewrite";
import { Option, Schema } from "effect";

/** The headers that tell a cache the locale answer depends on the request. */
export const LOCALE_VARY = "Accept-Language, Cookie";

/** The redirect that the request middleware answers before routing. */
const RedirectDecision = Schema.Struct({
  cacheControl: Schema.optionalKey(Schema.String),
  location: Schema.String,
  status: Schema.Literals([307, 308]),
  vary: Schema.optionalKey(Schema.String),
});

type RedirectDecision = typeof RedirectDecision.Type;

const SLASH_RUNS = /\/{2,}/gu;
const TRAILING_SLASHES = /\/+$/u;

/**
 * Collapses every run of slashes and removes the trailing ones. A path that
 * starts with two slashes would read as a protocol-relative address, so no
 * redirect target starts with `//`. The root path stays the root path.
 */
function normalizePathname(pathname: string) {
  return pathname.replace(SLASH_RUNS, "/").replace(TRAILING_SLASHES, "") || "/";
}

/** A permanent redirect to another path of the same host, or none when the path does not change. */
function redirectToPath(url: URL, pathname: string) {
  if (pathname === url.pathname) {
    return Option.none();
  }
  return Option.some(
    RedirectDecision.make({
      location: `${pathname}${url.search}`,
      status: 308,
    })
  );
}

/**
 * The 308 to the canonical slash spelling of a path: every run of slashes
 * collapses and the trailing ones go. Shared paths never redirect, and a path
 * that is already canonical has no answer.
 */
export function decideSlashRedirect(url: URL): Option.Option<RedirectDecision> {
  if (isSharedPath(url.pathname)) {
    return Option.none();
  }
  return redirectToPath(url, normalizePathname(url.pathname));
}

/**
 * The 308 to the public spelling of a locale-prefixed path, such as `/en/curricula`
 * to `/en/curriculum`. The server entry asks this before the negotiation, so a
 * Markdown request for a non-public spelling moves too. A school host has no
 * locale in its path, so it has no answer here.
 */
export function decideSpellingRedirect(input: {
  readonly isSchoolHost: boolean;
  readonly url: URL;
}): Option.Option<RedirectDecision> {
  if (input.isSchoolHost) {
    return Option.none();
  }
  return redirectToPath(input.url, toPublicPath(input.url.pathname));
}

/**
 * Whether the request names a language preference through its locale cookie
 * or an Accept-Language header. A crawler that sends neither receives a
 * permanent redirect to the default visitor locale so search engines
 * consolidate root links onto `/id` instead of marking `/id` as a duplicate.
 */
function hasLocaleSignal(headers: Headers) {
  const cookie = readCookie(headers, LOCALE_COOKIE).pipe(
    Option.flatMap(decodeLocale)
  );
  const language = Option.fromNullishOr(headers.get("accept-language")).pipe(
    Option.filter((value) => value.trim() !== "")
  );
  return Option.isSome(cookie) || Option.isSome(language);
}

/**
 * The redirect to the negotiated locale for the root path, which the router
 * answers after the negotiation, so a Markdown request for the root never waits
 * for a locale. A request carrying a locale cookie or Accept-Language receives
 * a 307 that varies by language; a crawler sending neither receives a 308 with
 * `Cache-Control: no-store` so search engines consolidate root equity onto the
 * default locale without letting caches stick one locale for all visitors. A
 * school host keeps its own home at the root, so it has no answer.
 */
export function decideRootRedirect(input: {
  readonly headers: Headers;
  /** Whether the host names a school. The caller reads the school address, so this seam stays free of tenant rules. */
  readonly isSchoolHost: boolean;
  readonly url: URL;
}): Option.Option<RedirectDecision> {
  if (input.isSchoolHost || input.url.pathname !== "/") {
    return Option.none();
  }
  const location = `/${negotiateLocale(input.headers)}${input.url.search}`;
  if (hasLocaleSignal(input.headers)) {
    return Option.some(
      RedirectDecision.make({
        location,
        status: 307,
        vary: LOCALE_VARY,
      })
    );
  }
  return Option.some(
    RedirectDecision.make({
      cacheControl: "no-store",
      location,
      status: 308,
      vary: LOCALE_VARY,
    })
  );
}
