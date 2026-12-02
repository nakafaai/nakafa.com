import type { Page } from "@playwright/test";
import { expect, test } from "@playwright/test";
import { Array as Arr, Effect, HashSet, Order } from "effect";
import { pinnedRoutes } from "@/e2e/support/corpus";
import { readMathFonts } from "@/e2e/support/fonts";
import { waitForCommittedAppRouter } from "@/e2e/support/navigation/readiness";
import { withObservedPageErrors } from "@/e2e/support/observe";
import { collectUnusedPreloads } from "@/e2e/support/preload";
import { waitForServedRoute } from "@/e2e/support/route";
import { paginationNavigation, SUBJECT_LINK } from "@/e2e/support/selector";
import { readinessTimeoutMilliseconds } from "@/e2e/support/timeout";

const lessonPath = /^\/en\/subjects\//u;

/**
 * Most lessons render on request, and the server answers each reader with the
 * whole page, so the check reads the page once the server has answered it.
 */
const verifyServedLessonFonts = Effect.fn("NakafaE2E.verifyServedLessonFonts")(
  function* (page: Page) {
    yield* waitForServedRoute(page, pinnedRoutes.inverse.en);
    const warnings = yield* collectUnusedPreloads(
      page,
      Effect.gen(function* () {
        yield* Effect.promise(() => page.goto(pinnedRoutes.inverse.en));
        yield* waitForCommittedAppRouter(
          page,
          pinnedRoutes.inverse.en,
          pinnedRoutes.inverse.en,
          readinessTimeoutMilliseconds
        );
      })
    );
    const fonts = yield* readMathFonts(page);

    yield* Effect.sync(() => {
      expect(fonts.preloaded.length).toBeGreaterThan(0);
      HashSet.fromIterable(fonts.preloaded)
        .pipe(HashSet.size, expect)
        .toBe(fonts.preloaded.length);
      // The stylesheet's request reuses each preload instead of fetching again.
      expect(Arr.sort(fonts.fetched, Order.String)).toEqual(
        Arr.sort(
          Arr.map(fonts.preloaded, (face) => `${face} link`),
          Order.String
        )
      );
      expect(Arr.sort(fonts.loaded, Order.String)).toEqual(
        Arr.sort(fonts.preloaded, Order.String)
      );
      expect(warnings).toEqual([]);
    });
  }
);

/**
 * Chromium never matches a font preload that script inserts with the
 * stylesheet's request, so a client navigation must add none.
 */
const verifyNavigationFonts = Effect.fn("NakafaE2E.verifyNavigationFonts")(
  function* (page: Page) {
    yield* Effect.promise(() => page.goto(pinnedRoutes.inverse.en));
    yield* waitForCommittedAppRouter(
      page,
      pinnedRoutes.inverse.en,
      pinnedRoutes.inverse.en,
      readinessTimeoutMilliseconds
    );
    const inserted = yield* Effect.promise(() =>
      page.evaluateHandle(() => {
        const hrefs: string[] = [];
        new MutationObserver((records) => {
          for (const record of records) {
            for (const node of record.addedNodes) {
              if (
                node instanceof HTMLLinkElement &&
                node.rel === "preload" &&
                node.as === "font"
              ) {
                hrefs.push(node.href);
              }
            }
          }
        }).observe(document.head, { childList: true });
        return hrefs;
      })
    );
    const previous = paginationNavigation(page).locator(SUBJECT_LINK).first();
    const target = yield* Effect.promise(() => previous.getAttribute("href"));
    yield* Effect.sync(() => {
      expect(target).toMatch(lessonPath);
      expect(target).not.toBe(pinnedRoutes.inverse.en);
    });
    const warnings = yield* collectUnusedPreloads(
      page,
      Effect.gen(function* () {
        yield* Effect.promise(() => previous.click());
        yield* Effect.promise(() =>
          page.waitForURL((url) => url.pathname === target)
        );
        yield* Effect.promise(() =>
          expect(page.locator("article .katex").first()).toBeVisible()
        );
      })
    );
    const hrefs = yield* Effect.promise(() => inserted.jsonValue());

    yield* Effect.sync(() => {
      expect(hrefs).toEqual([]);
      expect(warnings).toEqual([]);
    });
  }
);

/**
 * The home page draws a formula in its lesson section, after the first screen,
 * so its faces wait for the formula's first layout instead of sharing the
 * connection with the first screen's stylesheet and fonts.
 */
const verifyLaterMathFonts = Effect.fn("NakafaE2E.verifyLaterMathFonts")(
  function* (page: Page) {
    yield* Effect.promise(() => page.goto("/en"));
    yield* Effect.promise(() =>
      expect(page.locator("#lesson .katex").first()).toBeAttached()
    );
    const fonts = yield* readMathFonts(page);

    yield* Effect.sync(() => {
      expect(fonts.preloaded).toEqual([]);
    });
  }
);

test.describe("Math fonts", () => {
  test.use({ viewport: { height: 900, width: 1440 } });

  test("a cached lesson preloads each face its math draws, once", async ({
    page,
  }) => {
    await Effect.runPromise(
      withObservedPageErrors(page, verifyServedLessonFonts(page))
    );
  });

  test("a client navigation into a lesson adds no font preloads", async ({
    page,
  }) => {
    await Effect.runPromise(
      withObservedPageErrors(page, verifyNavigationFonts(page))
    );
  });

  test("a formula after the home page's first screen preloads no face", async ({
    page,
  }) => {
    await Effect.runPromise(
      withObservedPageErrors(page, verifyLaterMathFonts(page))
    );
  });
});
