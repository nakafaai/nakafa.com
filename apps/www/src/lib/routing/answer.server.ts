import type { Locale } from "@repo/internationalization/src/locale";
import { LocaleSchema } from "@repo/internationalization/src/locale";
import { Effect, Option, Schema } from "effect";
import { hasTryoutAttemptCapability } from "@/components/tryout/route/path";
import { answerRootDocument } from "@/lib/llms/negotiate.server";
import { isRawProfileAddress } from "@/lib/profile/gate";
import { readBrowserPage } from "@/lib/routing/browser.server";
import {
  readBareAddress,
  readBarePublishedAddress,
} from "@/lib/routing/locale/bare";
import { notFoundPageOf, withContentLanguage } from "@/lib/routing/missing";
import { readProjectedHtmlRouteRejection } from "@/lib/routing/public/projected";
import { readSourceBackedHtmlRouteRejection } from "@/lib/routing/public/source";
import {
  readGoneAddressLocale,
  readGoneSuccessorResponse,
  readMainSiteRedirect,
  readMigrationResponse,
  readMovedResponse,
  readRemovedAddressNotFound,
  readRobotsResponse,
  readRootRedirectResponse,
  readSlashRedirectResponse,
  readSpellingRedirectResponse,
} from "@/lib/routing/redirect";
import { isRenderedRoutePath } from "@/lib/routing/rendered";
import type { RouterHandler } from "@/lib/routing/routed.server";
import {
  answerRouted,
  UncaughtRequestError,
} from "@/lib/routing/routed.server";
import { readSchoolRefusal } from "@/lib/routing/school/refusal";
import { answerSchoolRefusal } from "@/lib/routing/school/refused.server";
import {
  answerSchoolPage,
  readSchoolStray,
} from "@/lib/routing/school/shell.server";
import { readPathSegments } from "@/lib/routing/template";
import { answerUnmatchedRequest } from "@/lib/routing/unmatched.server";
import { answerStaticFunction } from "@/lib/static/serve.server";
import { readSchoolTreeGate } from "@/lib/tenant/gate";

/** Names a failure of a decision as the entry's uncaught error, and keeps an error that already is one. */
function toUncaughtRequestError(cause: unknown) {
  return Schema.is(UncaughtRequestError)(cause)
    ? cause
    : new UncaughtRequestError({ cause });
}

/**
 * Answers the app's own not-found page at the visitor's address, in the locale
 * that the address names. The router renders the address with the page in its
 * server context, so the root route answers not found and the browser hydrates
 * the same root match at the same address.
 */
const answerNotFound = Effect.fn("www.routing.answer.notFound")(function* (
  request: Request,
  locale: Locale,
  route: RouterHandler
) {
  const response = yield* answerRouted(
    request,
    route,
    Option.some(notFoundPageOf(request, locale))
  );
  return withContentLanguage(response, locale);
});

/**
 * Answers a rejection that names no page the Worker renders with the static
 * not-found page, and any other rejection with the app's own not-found page.
 */
const answerRejection = Effect.fn("www.routing.answer.rejection")(function* (
  request: Request,
  locale: Locale,
  route: RouterHandler
) {
  if (!isRenderedRoutePath(new URL(request.url))) {
    return yield* answerUnmatchedRequest(request);
  }
  return yield* answerNotFound(request, locale, route);
});

/**
 * Answers an address that is gone for good with the page of a missing address and
 * the status 410 Gone, so a crawler drops it faster than a 404.
 */
const answerGone = Effect.fn("www.routing.answer.gone")(function* (
  request: Request,
  locale: Locale,
  route: RouterHandler
) {
  const missing = yield* answerRejection(request, locale, route);
  return new Response(missing.body, {
    headers: missing.headers,
    status: 410,
    statusText: "Gone",
  });
});

/**
 * Whether a request names a page in a locale that no Worker route renders. Such a
 * page is an asset of the release when it exists, so a request for one that reaches
 * the Worker names no page, and the content reads that could only say so are skipped.
 */
function namesUnrenderedPage(request: Request) {
  const url = new URL(request.url);
  const [locale] = readPathSegments(url.pathname);
  return Schema.is(LocaleSchema)(locale) && !isRenderedRoutePath(url);
}

/**
 * Answers a request that no address decision answered: the not-found page of a
 * document that the projection does not own, then the root's locale redirect, then
 * the static answer of a static server function's call (`answerStaticFunction`),
 * then the static shell of a school page, or else the router's page. A path that no Worker route renders answers the
 * static not-found page before the router runs.
 */
const answerRouter = Effect.fn("www.routing.answer.router")(function* (
  request: Request,
  route: RouterHandler
) {
  const url = new URL(request.url);
  const rejected = yield* readProjectedHtmlRouteRejection({
    hasAttemptCapability: hasTryoutAttemptCapability(url.searchParams),
    pathname: url.pathname,
  }).pipe(Effect.mapError(toUncaughtRequestError));
  if (rejected !== null) {
    return yield* answerRejection(request, rejected, route);
  }

  const root = readRootRedirectResponse(request);
  if (Option.isSome(root)) {
    return yield* answerRootDocument(request, root.value);
  }
  if (!isRenderedRoutePath(url)) {
    return yield* answerUnmatchedRequest(request);
  }
  const stored = yield* answerStaticFunction(request);
  if (Option.isSome(stored)) {
    return stored.value;
  }
  return yield* answerSchoolPage(request, 200, answerRouted(request, route));
});

/**
 * Answers one request before the router runs. The address and the headers alone
 * decide each answer, in this order: a host under the production domain that
 * names no school moves to the main site; a non-canonical slash spelling moves to
 * its canonical address; a non-public spelling moves to its public address.
 * A bare signed Page with a localized asset moves to that page. A
 * school tree path answers not found, a file that a school host's address names
 * answers the static not-found page before any read, and a refused school page
 * answers the static not-found page made for a school host. A page whose route renders only
 * in the browser, such as a learner's home or settings, answers the browser shell.
 * A visitor's try-out track, set or section answers the page that the build wrote
 * for every visitor, before any content read. A removed address answers not found, and a migrated or moved
 * address moves to its successor. Any other address that names no locale, the main
 * host's School pages included, moves to the negotiated locale (`locale/bare.ts`),
 * so a typed address without a locale never answers not found. A raw user address answers the static
 * not-found page, its Markdown spelling included. A page in
 * a locale that no Worker route renders answers the static not-found page before
 * any content read, and a document that the source does not own answers not found
 * (ADR 0026). The root then moves to the negotiated locale.
 * The router answers the rest only for a path that a Worker route renders: every
 * other path, a probe for a file included, answers the static not-found page.
 * Every not-found answer is that static page unless a Worker route renders the
 * path, which answers the app's own page in the address's locale. Markdown is
 * negotiated only where the Worker answers already: the root answers its locale
 * home's twin, and the entry answers a not-found page as Markdown. Every other
 * page is an asset, so an agent reads its `.md` twin, which the build writes
 * beside its HTML.
 */
export const answerRequest = Effect.fn("www.routing.answer.request")(function* (
  request: Request,
  route: RouterHandler
) {
  const robots = readRobotsResponse(request);
  if (Option.isSome(robots)) {
    return robots.value;
  }

  const mainSite = readMainSiteRedirect(request);
  if (Option.isSome(mainSite)) {
    return mainSite.value;
  }

  const slash = readSlashRedirectResponse(request);
  if (Option.isSome(slash)) {
    return slash.value;
  }

  const spelling = readSpellingRedirectResponse(request);
  if (Option.isSome(spelling)) {
    return spelling.value;
  }

  const publishedPage = yield* readBarePublishedAddress(request);
  if (Option.isSome(publishedPage)) {
    return publishedPage.value;
  }

  const schoolTree = readSchoolTreeGate(request);
  if (Option.isSome(schoolTree)) {
    return yield* answerRejection(request, schoolTree.value, route);
  }

  const schoolStray = yield* readSchoolStray(request);
  if (Option.isSome(schoolStray)) {
    return schoolStray.value;
  }

  const refused = yield* readSchoolRefusal(request);
  if (Option.isSome(refused)) {
    return yield* answerSchoolRefusal(
      request,
      refused.value,
      answerRejection(request, refused.value, route)
    );
  }

  const browserPage = yield* readBrowserPage(request);
  if (Option.isSome(browserPage)) {
    return browserPage.value;
  }

  const removed = yield* readRemovedAddressNotFound(request).pipe(
    Effect.mapError(toUncaughtRequestError)
  );
  if (Option.isSome(removed)) {
    return yield* answerGone(request, removed.value, route);
  }

  const migrated = yield* readMigrationResponse(request).pipe(
    Effect.mapError(toUncaughtRequestError)
  );
  if (Option.isSome(migrated)) {
    return migrated.value;
  }

  const moved = readMovedResponse(request);
  if (Option.isSome(moved)) {
    return moved.value;
  }

  const goneSuccessor = yield* readGoneSuccessorResponse(request).pipe(
    Effect.mapError(toUncaughtRequestError)
  );
  if (Option.isSome(goneSuccessor)) {
    return goneSuccessor.value;
  }

  const gone = readGoneAddressLocale(request);
  if (Option.isSome(gone)) {
    return yield* answerGone(request, gone.value, route);
  }

  const bare = readBareAddress(request);
  if (Option.isSome(bare)) {
    return bare.value;
  }

  if (isRawProfileAddress(request)) {
    return yield* answerUnmatchedRequest(request);
  }

  const url = new URL(request.url);
  if (namesUnrenderedPage(request)) {
    return yield* answerUnmatchedRequest(request);
  }

  const sourceRejection = yield* readSourceBackedHtmlRouteRejection({
    method: request.method,
    pathname: url.pathname,
  }).pipe(Effect.mapError(toUncaughtRequestError));
  if (sourceRejection !== null) {
    return yield* answerRejection(request, sourceRejection, route);
  }

  return yield* answerRouter(request, route).pipe(
    Effect.mapError(toUncaughtRequestError)
  );
});
