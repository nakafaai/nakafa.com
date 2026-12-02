import { LocaleSchema } from "@repo/internationalization/src/locale";
import { negotiateLocale } from "@repo/internationalization/src/negotiate";
import {
  decideRootRedirect,
  decideSlashRedirect,
  decideSpellingRedirect,
  LOCALE_VARY,
} from "@repo/internationalization/src/redirect";
import { isSharedPath } from "@repo/internationalization/src/rewrite";
import { SITE_ORIGIN } from "@repo/seo/origin";
import { siteUrlKeys } from "@repo/site/keys";
import { Effect, Option, Schema } from "effect";
import { hasTryoutAttemptCapability } from "@/components/tryout/route/path";
import { readLlmsMarkdownPathname } from "@/lib/llms/routes";
import { readMovedRedirect } from "@/lib/routing/moved";
import { isGoneAddress } from "@/lib/routing/public/gone";
import { readPublicUrlMigrationRedirect } from "@/lib/routing/public/migration";
import { readRetiredPublicRoute } from "@/lib/routing/public/retired";
import { readPathSegments } from "@/lib/routing/public/tryout/route";
import {
  readHostRole,
  readRequestHostname,
  readRequestHostRole,
} from "@/lib/routing/school/host";
import { renderPrivateRobotsTxt, renderRobotsTxt } from "@/lib/seo/robots";

/**
 * The answer to a retired public address, as a Response, or none. The
 * successor keeps the Markdown suffix and the query string of the request. The
 * server entry asks this after the school gates and the removed-address answer,
 * and before the moved addresses.
 */
export const readMigrationResponse = Effect.fn("www.routing.migrationResponse")(
  function* (request: Request) {
    const url = new URL(request.url);
    const { markdownExtension, pathname } = readLlmsMarkdownPathname(
      url.pathname
    );
    const migration = yield* readPublicUrlMigrationRedirect({
      hasAttemptCapability: hasTryoutAttemptCapability(url.searchParams),
      method: request.method,
      pathname,
    });
    if (migration === null) {
      return Option.none();
    }
    return Option.some(
      new Response(null, {
        headers: {
          location: `${migration.destination}${markdownExtension}${url.search}`,
        },
        status: migration.status,
      })
    );
  }
);

/**
 * Whether a request came to the deployment's own address: staging serves
 * `staging.nakafa.com`, and a Portless run serves `nakafa.local.nakafa.com`, whose
 * names the host role refuses. Only the deployment knows its address
 * (`SITE_URL`), so the host role cannot decide it.
 */
function isOwnHost(request: Request) {
  return Option.exists(
    readRequestHostname(request.headers),
    (hostname) => hostname === new URL(siteUrlKeys().SITE_URL).hostname
  );
}

/**
 * The redirect of a refused host and of the School product's host (ADR 0026): the
 * same path and query open on the main site, with a 307. Only the path and query
 * move, so a path that starts with two slashes stays on the main site. A shared
 * path, such as the robots file, answers on every host, so the refused host
 * serves it itself. The deployment's own address is its main site and never
 * moves. The home of `school.nakafa.com` opens the School landing in the
 * negotiated locale, so the product's own host lands on it.
 */
export function readMainSiteRedirect(
  request: Request
): Option.Option<Response> {
  const role = readRequestHostRole(request.headers);
  if (
    (role._tag !== "Refused" && role._tag !== "Product") ||
    isOwnHost(request)
  ) {
    return Option.none();
  }
  const url = new URL(request.url);
  if (isSharedPath(url.pathname)) {
    return Option.none();
  }
  const target = new URL(SITE_ORIGIN);
  target.search = url.search;
  if (url.pathname === "/" && role._tag === "Product") {
    target.pathname = `/${negotiateLocale(request.headers)}/school`;
    return Option.some(
      new Response(null, {
        headers: { location: target.href, vary: LOCALE_VARY },
        status: 307,
      })
    );
  }
  target.pathname = url.pathname;
  return Option.some(
    new Response(null, {
      headers: { location: target.href },
      status: 307,
    })
  );
}

/**
 * The locale of the not-found page that answers a public address which is removed
 * for good, or none for an address that stays. The server entry asks this before
 * the migrations, so a removed address never moves to a successor.
 */
export const readRemovedAddressNotFound = Effect.fn(
  "www.routing.removedAddressNotFound"
)(function* (request: Request) {
  const url = new URL(request.url);
  const { pathname } = readLlmsMarkdownPathname(url.pathname);
  const removed = yield* readRetiredPublicRoute({
    hasAttemptCapability: hasTryoutAttemptCapability(url.searchParams),
    pathname,
  });
  return removed
    ? Option.some(negotiateLocale(request.headers))
    : Option.none();
});

/**
 * The successor of a locale-less address of a retired family (`isGoneAddress`)
 * that the migrations redirect in the negotiated locale, as a 307 that varies by
 * language, so the address moves there in one hop instead of through its localized
 * spelling. None for any other address.
 */
export const readGoneSuccessorResponse = Effect.fn("www.routing.goneSuccessor")(
  function* (request: Request) {
    const url = new URL(request.url);
    const { markdownExtension, pathname } = readLlmsMarkdownPathname(
      url.pathname
    );
    const [first] = readPathSegments(pathname);
    if (!isGoneAddress(pathname) || Schema.is(LocaleSchema)(first)) {
      return Option.none();
    }
    const migration = yield* readPublicUrlMigrationRedirect({
      hasAttemptCapability: hasTryoutAttemptCapability(url.searchParams),
      method: request.method,
      pathname: `/${negotiateLocale(request.headers)}${pathname}`,
    });
    if (migration === null) {
      return Option.none();
    }
    return Option.some(
      new Response(null, {
        headers: {
          location: `${migration.destination}${markdownExtension}${url.search}`,
          vary: LOCALE_VARY,
        },
        status: 307,
      })
    );
  }
);

/**
 * The locale of the page that answers an address of a retired family that no page
 * took over (`isGoneAddress`): the address's own locale, or the negotiated one for
 * an address without one. The server entry answers it 410 Gone after the
 * migrations, the moved addresses and the gone successors, so any address with a
 * successor still moves there.
 */
export function readGoneAddressLocale(request: Request) {
  const { pathname } = readLlmsMarkdownPathname(new URL(request.url).pathname);
  if (!isGoneAddress(pathname)) {
    return Option.none();
  }
  const [first] = readPathSegments(pathname);
  return Option.some(
    Schema.is(LocaleSchema)(first) ? first : negotiateLocale(request.headers)
  );
}

/**
 * Answers `/robots.txt` per host role: the main site serves the production
 * crawler policy (`renderRobotsTxt`), while every school, product, and refused
 * subdomain disallows crawling (`renderPrivateRobotsTxt`) so private school
 * hosts never advertise the main sitemap.
 */
export function readRobotsResponse(request: Request): Option.Option<Response> {
  const url = new URL(request.url);
  if (
    url.pathname !== "/robots.txt" ||
    (request.method !== "GET" && request.method !== "HEAD")
  ) {
    return Option.none();
  }
  const body =
    readRequestHostRole(request.headers)._tag === "Main"
      ? renderRobotsTxt()
      : renderPrivateRobotsTxt();
  return Option.some(
    new Response(request.method === "HEAD" ? null : body, {
      headers: {
        "cache-control": "public, max-age=3600",
        "content-type": "text/plain; charset=utf-8",
      },
    })
  );
}

/** The Response of one redirect decision: its location, status, optional Vary, and optional Cache-Control. */
function toRedirectResponse(decision: {
  readonly cacheControl?: string;
  readonly location: string;
  readonly status: 307 | 308;
  readonly vary?: string;
}) {
  return new Response(null, {
    headers: {
      location: decision.location,
      ...(decision.vary === undefined ? {} : { vary: decision.vary }),
      ...(decision.cacheControl === undefined
        ? {}
        : { "cache-control": decision.cacheControl }),
    },
    status: decision.status,
  });
}

/**
 * The redirect of a non-canonical slash spelling, as a Response, or none. The
 * server entry asks this before the negotiation, so a Markdown request for a
 * trailing slash moves to the canonical address and never meets a 406.
 */
export function readSlashRedirectResponse(
  request: Request
): Option.Option<Response> {
  return Option.map(
    decideSlashRedirect(new URL(request.url)),
    toRedirectResponse
  );
}

/**
 * The redirect of a non-public spelling of a localized path, such as
 * `/en/curricula` for `/en/curriculum`, as a Response, or none. The server entry
 * asks this before the negotiation, so a Markdown request for the non-public
 * spelling moves to the public address too.
 */
export function readSpellingRedirectResponse(
  request: Request
): Option.Option<Response> {
  const url = new URL(request.url);
  const isSchoolHost = readHostRole(url.hostname)._tag === "School";
  return Option.map(
    decideSpellingRedirect({ isSchoolHost, url }),
    toRedirectResponse
  );
}

/**
 * The redirect of an address that the product moved, as a Response, or none.
 * The server entry asks this before the negotiation: the reference site answered
 * these addresses in its configuration, before any middleware, so a Markdown
 * request for a moved address moves too.
 */
export function readMovedResponse(request: Request): Option.Option<Response> {
  return Option.map(
    readMovedRedirect(new URL(request.url)),
    (moved) =>
      new Response(null, {
        headers: { location: moved.location },
        status: moved.status,
      })
  );
}

/**
 * The redirect of the main site's root to the negotiated locale, as a Response,
 * or none. The server entry asks this after the negotiation, because the answer
 * to a Markdown request does not depend on the locale.
 */
export function readRootRedirectResponse(
  request: Request
): Option.Option<Response> {
  const url = new URL(request.url);
  const isSchoolHost = readHostRole(url.hostname)._tag === "School";
  return Option.map(
    decideRootRedirect({ headers: request.headers, isSchoolHost, url }),
    toRedirectResponse
  );
}
