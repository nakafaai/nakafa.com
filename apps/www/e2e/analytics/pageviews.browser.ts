import type { Page, Request } from "@playwright/test";
import { expect, test } from "@playwright/test";
import {
  Array as Arr,
  Effect,
  MutableHashSet,
  MutableList,
  Option,
  Schema,
} from "effect";
import { withBrowserContext } from "@/e2e/support/context";
import { withObservedPageErrors } from "@/e2e/support/observe";
import {
  readinessTimeoutMilliseconds,
  servedTimeoutMilliseconds,
} from "@/e2e/support/timeout";

const CapturedIngestSchema = Schema.Struct({
  event: Schema.String,
  properties: Schema.Record(Schema.String, Schema.Unknown),
  uuid: Schema.optional(Schema.Unknown),
});

type CapturedIngest = typeof CapturedIngestSchema.Type;

const IngestBodySchema = Schema.Union([
  CapturedIngestSchema,
  Schema.Struct({ batch: Schema.Array(CapturedIngestSchema) }),
]);

function readIngestBody(request: Request): CapturedIngest | null {
  const raw: unknown = Effect.runSync(
    Effect.try({
      try: () => request.postDataJSON(),
      catch: () => null,
    })
  );
  return Schema.decodeUnknownOption(IngestBodySchema)(raw).pipe(
    Option.flatMap((body) =>
      "batch" in body ? Option.fromNullishOr(body.batch[0]) : Option.some(body)
    ),
    Option.getOrNull
  );
}

const observeIngest = Effect.fn("NakafaE2E.observeIngest")(function* (
  page: Page
) {
  const captured = MutableList.make<CapturedIngest>();
  yield* Effect.promise(() =>
    page.route(
      (url) => url.pathname === "/e/" || url.pathname === "/batch/",
      (route) => {
        const ingest = readIngestBody(route.request());
        if (ingest) {
          MutableList.append(captured, ingest);
        }
        return route.abort();
      }
    )
  );
  return captured;
});

/** Counts distinct pageviews so transport retries cannot inflate the total. */
function pageviewCount(captured: MutableList.MutableList<CapturedIngest>) {
  const uuids = MutableHashSet.empty<unknown>();
  let count = 0;
  for (const entry of MutableList.toArray(captured)) {
    if (entry.event !== "$pageview") {
      continue;
    }
    if (entry.uuid === undefined || !MutableHashSet.has(uuids, entry.uuid)) {
      MutableHashSet.add(uuids, entry.uuid);
      count += 1;
    }
  }
  return count;
}

function pageviews(captured: MutableList.MutableList<CapturedIngest>) {
  const seen = MutableHashSet.empty<unknown>();
  return Arr.filter(MutableList.toArray(captured), (entry) => {
    if (entry.event !== "$pageview" || MutableHashSet.has(seen, entry.uuid)) {
      return false;
    }
    MutableHashSet.add(seen, entry.uuid);
    return true;
  });
}

const waitForPageviews = (
  captured: MutableList.MutableList<CapturedIngest>,
  count: number,
  timeout = readinessTimeoutMilliseconds
) =>
  Effect.promise(() =>
    expect.poll(() => pageviewCount(captured), { timeout }).toBe(count)
  );

/**
 * Waits for the first pageview of a page nobody touches. The SDK starts once the page is read, after a gesture or
 * ten seconds untouched (ADR 0039 D4), so the first view comes that long after the page settles.
 */
const waitForFirstPageview = (
  captured: MutableList.MutableList<CapturedIngest>
) => waitForPageviews(captured, 1, servedTimeoutMilliseconds);

/**
 * Stands in for Google's consent message before the page loads: a callback queue
 * that runs each callback at once and a TCF API that answers with the visitor's
 * storage consent where the message asks. The page keeps the listener, so a test
 * can answer again later with `answerConsent`.
 */
const standInConsentMessage = (page: Page, storage: boolean) =>
  Effect.promise(() =>
    page.addInitScript((granted: boolean) => {
      const listeners: ((data: unknown, success: boolean) => void)[] = [];
      const answer = (consent: boolean) => ({
        eventStatus: "useractioncomplete",
        gdprApplies: true,
        purpose: { consents: { 1: consent } },
      });
      Reflect.set(window, "googlefc", {
        callbackQueue: {
          push: (entry: { CONSENT_API_READY?: () => void }) =>
            entry.CONSENT_API_READY?.(),
        },
      });
      Reflect.set(
        window,
        "__tcfapi",
        (
          _command: string,
          _version: number,
          listener: (data: unknown, success: boolean) => void
        ) => {
          listeners.push(listener);
          listener(answer(granted), true);
        }
      );
      Reflect.set(window, "answerConsent", (consent: boolean) => {
        for (const listener of listeners) {
          listener(answer(consent), true);
        }
      });
    }, storage)
  );

test("baseline counts one cookieless pageview without consent", async ({
  baseURL,
  browser,
}) => {
  expect(baseURL).toBeTruthy();
  await Effect.runPromise(
    withBrowserContext(
      browser,
      { baseURL: baseURL ?? "", serviceWorkers: "block" },
      (context) =>
        Effect.gen(function* () {
          const page = yield* Effect.promise(() => context.newPage());
          yield* withObservedPageErrors(
            page,
            Effect.gen(function* () {
              const captured = yield* observeIngest(page);
              const response = yield* Effect.promise(() =>
                page.goto("/en?e2e=baseline#frag", {
                  waitUntil: "domcontentloaded",
                })
              );
              yield* Effect.sync(() => expect(response?.ok()).toBe(true));
              yield* waitForFirstPageview(captured);

              const [view] = pageviews(captured);
              expect(view?.properties.$cookieless_mode).toBe(true);
              expect(view?.properties.$current_url).toBe(`${baseURL}/en`);
              expect(view?.properties.$user_id).toBeUndefined();
              const keys = yield* Effect.promise(() =>
                page.evaluate(() => Object.keys(window.localStorage))
              );
              expect(
                Arr.filter(
                  keys,
                  (key) =>
                    key.startsWith("ph_") || key.startsWith("__ph_opt_in_out")
                )
              ).toEqual([]);
            })
          );
        })
    )
  );
});

test("a consent that Google's message grants upgrades to attributed pageviews", async ({
  baseURL,
  browser,
}) => {
  expect(baseURL).toBeTruthy();
  await Effect.runPromise(
    withBrowserContext(
      browser,
      { baseURL: baseURL ?? "", serviceWorkers: "block" },
      (context) =>
        Effect.gen(function* () {
          const page = yield* Effect.promise(() => context.newPage());
          yield* withObservedPageErrors(
            page,
            Effect.gen(function* () {
              const captured = yield* observeIngest(page);
              yield* standInConsentMessage(page, true);
              const response = yield* Effect.promise(() =>
                page.goto("/en", { waitUntil: "domcontentloaded" })
              );
              yield* Effect.sync(() => expect(response?.ok()).toBe(true));
              yield* waitForFirstPageview(captured);

              yield* Effect.promise(() =>
                page.evaluate(() => {
                  window.history.pushState({}, "", "/en/e2e-nav?x=1");
                })
              );
              yield* waitForPageviews(captured, 2);

              const views = pageviews(captured);
              expect(views).toHaveLength(2);
              expect(views[0]?.properties.$cookieless_mode).toBeUndefined();
              expect(views[0]?.properties.$geoip_disable).toBe(false);
              expect(views[1]?.properties.$current_url).toContain("?x=1");
            })
          );
        })
    )
  );
});

test("grant keeps exact counts and attributes the next view", async ({
  baseURL,
  browser,
}) => {
  expect(baseURL).toBeTruthy();
  await Effect.runPromise(
    withBrowserContext(
      browser,
      { baseURL: baseURL ?? "", serviceWorkers: "block" },
      (context) =>
        Effect.gen(function* () {
          const page = yield* Effect.promise(() => context.newPage());
          yield* withObservedPageErrors(
            page,
            Effect.gen(function* () {
              const captured = yield* observeIngest(page);
              yield* standInConsentMessage(page, false);
              const response = yield* Effect.promise(() =>
                page.goto("/en", { waitUntil: "domcontentloaded" })
              );
              yield* Effect.sync(() => expect(response?.ok()).toBe(true));
              yield* waitForFirstPageview(captured);

              yield* Effect.promise(() =>
                page.evaluate(() => Reflect.get(window, "answerConsent")(true))
              );
              expect(pageviewCount(captured)).toBe(1);

              yield* Effect.promise(() =>
                page.evaluate(() => {
                  window.history.pushState({}, "", "/en/e2e-nav?x=1");
                })
              );
              yield* waitForPageviews(captured, 2);

              const views = pageviews(captured);
              expect(views).toHaveLength(2);
              expect(views[0]?.properties.$cookieless_mode).toBe(true);
              expect(views[1]?.properties.$cookieless_mode).toBeUndefined();
              expect(views[1]?.properties.$current_url).toContain("?x=1");
            })
          );
        })
    )
  );
});
