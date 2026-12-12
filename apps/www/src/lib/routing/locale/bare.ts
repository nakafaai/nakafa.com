import { env } from "cloudflare:workers";
import { PublicPathSchema } from "@nakafa/aksara-contracts/ids";
import type { Locale } from "@repo/internationalization/src/locale";
import { VISITOR_LOCALE } from "@repo/internationalization/src/locale";
import { negotiateLocale } from "@repo/internationalization/src/negotiate";
import { readSpellingLocale } from "@repo/internationalization/src/pathnames";
import { LOCALE_VARY } from "@repo/internationalization/src/redirect";
import { Array as Arr, Effect, Option, Schema } from "effect";
import {
  isApplicationRoutePath,
  isReservedPagePath,
  SCHOOL_ROOT,
} from "@/lib/ownership/route";
import { isBareSchoolPage } from "@/lib/routing/locale/address";
import { hasStaticRelease } from "@/lib/routing/release";
import { isBareRoutePath } from "@/lib/routing/rendered";
import { routeRewrite } from "@/lib/routing/rewrite";
import { readHostRole } from "@/lib/routing/school/host";

/** A first path segment shaped like a locale code, such as `fr` or `EN`. */
const LOCALE_SHAPED_SEGMENT = /^[a-z]{2}$/iu;

/**
 * Signed public page slugs shared across every locale (`packages/corpus/pages`).
 * Locale-unique legal slugs redirect permanently to their own locale in `moved.ts`.
 */
const SHARED_LEGAL_PAGE_SLUGS = [
  "data-processing-agreement",
  "developers",
  "privacy-policy",
  "security-policy",
  "terms-of-service",
] as const;

/** Whether a bare path names a real page under `locale`. */
function isKnownBareTarget(locale: Locale, publicPath: string) {
  return (
    isApplicationRoutePath(locale, publicPath) ||
    Arr.contains(SHARED_LEGAL_PAGE_SLUGS, publicPath)
  );
}

/** Resolves the locale for a non-spelled bare path, falling back to `VISITOR_LOCALE` for multi-locale spellings like `/kurikulum`. */
function resolveBareLocale(negotiated: Locale, publicPath: string) {
  if (isKnownBareTarget(negotiated, publicPath)) {
    return Option.some(negotiated);
  }
  if (isKnownBareTarget(VISITOR_LOCALE, publicPath)) {
    return Option.some(VISITOR_LOCALE);
  }
  return Option.none();
}

/**
 * Whether a request names a bare page address: its path, after the router's
 * input rewrite, names neither a locale nor a Worker route of its own, or it is
 * one of the main host's School pages without a locale. A school host's path
 * becomes its school tree, so it is never bare, and an API route, a discovery
 * file or a server function keeps its own route.
 */
function isBareAddress(url: URL) {
  return (
    isBareRoutePath(url) ||
    isBareSchoolPage(routeRewrite.input({ url }).pathname)
  );
}

/** Keeps the visitor's query and varies the redirect on the locale negotiation inputs. */
function negotiatedRedirect(url: URL, locale: Locale) {
  return new Response(null, {
    headers: {
      location: `/${locale}${url.pathname}${url.search}`,
      vary: LOCALE_VARY,
    },
    status: 307,
  });
}

/**
 * Resolves bare two-segment Page addresses against the current Worker assets.
 * This preserves feature, comparison, and School capability URLs without a
 * second list of slugs. Tenant pages and Worker routes keep their own routing.
 */
export const readBarePublishedAddress = Effect.fn("www.routing.bare.published")(
  function* (request: Request) {
    const url = new URL(request.url);
    const publicPath = url.pathname.slice(1);
    const [first, slug, extra] = publicPath.split("/");
    const locale = negotiateLocale(request.headers);
    if (
      !(hasStaticRelease() && first && slug) ||
      extra !== undefined ||
      LOCALE_SHAPED_SEGMENT.test(first) ||
      !Schema.is(PublicPathSchema)(publicPath) ||
      isReservedPagePath(locale, publicPath) ||
      readHostRole(url.hostname)._tag === "School" ||
      !(isBareRoutePath(url) || first === SCHOOL_ROOT)
    ) {
      return Option.none();
    }

    const destination = new URL(`/${locale}${url.pathname}`, url);
    const asset = yield* Effect.promise(() =>
      env.ASSETS.fetch(new Request(destination, { method: "HEAD" }))
    );
    return asset.ok
      ? Option.some(negotiatedRedirect(url, locale))
      : Option.none();
  }
);

/**
 * The redirect of a known bare page address, such as `/quran/2?ayah=5`,
 * `/@username/chat` or `/school/pricing`, or none. A first segment that is one
 * locale's public spelling, such as `materi`, names that locale and opens there
 * with a 308 when its shape matches that locale's routes. Any other known bare
 * route opens in the negotiated locale (falling back to `VISITOR_LOCALE` for
 * multi-locale spellings such as `/kurikulum`) with a 307 that varies on
 * language and cookie, keeping the query. Unknown bare paths return none so
 * crawlers receive an immediate 404 instead of a 307-to-404 redirect chain.
 */
export function readBareAddress(request: Request): Option.Option<Response> {
  const url = new URL(request.url);
  if (!isBareAddress(url)) {
    return Option.none();
  }
  const segments = Arr.filter(
    url.pathname.split("/"),
    (segment) => segment !== ""
  );
  const isPage =
    Option.exists(
      Arr.head(segments),
      (first) => !LOCALE_SHAPED_SEGMENT.test(first)
    ) && Option.exists(Arr.last(segments), (last) => !last.includes("."));
  if (!isPage) {
    return Option.none();
  }
  const publicPath = Arr.join(segments, "/");
  const spelled = Option.flatMap(Arr.head(segments), readSpellingLocale);
  if (Option.isSome(spelled)) {
    if (!isKnownBareTarget(spelled.value, publicPath)) {
      return Option.none();
    }
    return Option.some(
      new Response(null, {
        headers: {
          location: `/${spelled.value}${url.pathname}${url.search}`,
        },
        status: 308,
      })
    );
  }
  const targetLocale = resolveBareLocale(
    negotiateLocale(request.headers),
    publicPath
  );
  if (Option.isNone(targetLocale)) {
    return Option.none();
  }
  return Option.some(negotiatedRedirect(url, targetLocale.value));
}
