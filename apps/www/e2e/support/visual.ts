import type { Locator, Page } from "@playwright/test";
import { expect } from "@playwright/test";
import { Array as Arr, Duration, Effect, Option } from "effect";
import { waitForStableCanvas } from "@/e2e/support/canvas";
import { scrollToElement } from "@/e2e/support/input";
import {
  readCumulativeLayoutShift,
  readPageLayoutShift,
} from "@/e2e/support/layout";
import { revealDrawnScene } from "@/e2e/support/scene";
import {
  CARD,
  MATH_SCENE,
  VISUAL_CARD,
  VISUAL_CARD_TOOLBAR,
} from "@/e2e/support/selector";
import { revealTimeoutMilliseconds } from "@/e2e/support/timeout";

/** How long one attempt of a retried check waits before the next one. */
const ATTEMPT_TIMEOUT_MILLISECONDS = 1000;
/** Readings of the session's layout shift that must agree before a step. */
const SETTLED_READINGS = 2;
const SETTLE_ATTEMPTS = 10;

/** The animated lab's scene, which names how many bacteria it draws. */
export const BACTERIA_SCENE = "[data-bacteria-count]";
/** The animated lab's generation that names the start, such as "0 h". */
const FIRST_GENERATION = /^0\s/u;

/** Hides the Fullscreen API the way iPhone Safari does for everything but video. */
export function hideFullscreenApi() {
  Object.defineProperty(Document.prototype, "fullscreenEnabled", {
    configurable: true,
    get: () => false,
  });
}

/**
 * Removes popovers the way Safari before version 17 lacks them: no popover methods, and no meaning for the `popover`
 * attribute. UI SDK still writes `popover="manual"` on a popup's host and tries `showPopover`, which such a Safari
 * ignores, so the host stays in the page where its z-index lays it over the rest. This engine's own style sheet would
 * hide every host whose popover is closed, so the attribute is taken off as soon as it is written, as that Safari
 * never reads it.
 */
export function hidePopoverApi() {
  for (const method of ["showPopover", "hidePopover", "togglePopover"]) {
    Reflect.deleteProperty(HTMLElement.prototype, method);
  }
  new MutationObserver((changes) => {
    for (const change of changes) {
      if (change.target instanceof Element) {
        change.target.removeAttribute("popover");
      }
    }
  }).observe(document, {
    attributeFilter: ["popover"],
    attributes: true,
    subtree: true,
  });
}

/**
 * Opens a lesson and proves every visual card carries the full screen action.
 *
 * A server-rendered lesson belongs to React only once React commits its
 * hydration. Until then a provider above it that changes as the page starts,
 * such as the session finishing loading, can make React render the whole
 * lesson again on the client, and so can a press that reaches the lesson
 * first. Both replace every element a check has found. The key React puts on
 * an element does not show a commit, because React writes it while it renders
 * a hydration it can still drop. A check therefore presses or marks a card
 * only after the card shows a sign that only a committed tree gives: the lab's
 * autoplay, a scene's canvas, or a chart's plot, which the server never
 * renders.
 */
export const openVisualLesson = Effect.fn("NakafaE2E.openVisualLesson")(
  function* (page: Page, href: string, fullscreen: string) {
    const response = yield* Effect.promise(() =>
      page.goto(href, { waitUntil: "domcontentloaded" })
    );
    yield* Effect.sync(() => expect(response?.ok()).toBe(true));
    yield* Effect.promise(() => page.waitForLoadState("networkidle"));
    const cards = page.locator(VISUAL_CARD);
    // A card the server streamed can wait hidden beside the lesson React
    // renders, so each attempt counts the cards again.
    yield* Effect.promise(() =>
      expect(async () => {
        const count = await cards.count();
        expect(count).toBeGreaterThan(0);
        // Cards far from the viewport skip rendering but keep their controls.
        await expect(
          cards.getByRole("button", {
            exact: true,
            includeHidden: true,
            name: fullscreen,
          })
        ).toHaveCount(count, { timeout: ATTEMPT_TIMEOUT_MILLISECONDS });
      }).toPass({ timeout: revealTimeoutMilliseconds })
    );
  }
);

/** Scrolls to the visual card that holds `content`, the first by default. */
export const revealCard = Effect.fn("NakafaE2E.revealVisualCard")(function* (
  page: Page,
  content: string,
  index = 0
) {
  const card = page
    .locator(`${VISUAL_CARD} > ${CARD}`)
    .filter({ has: page.locator(content) })
    .nth(index);
  // A content-visibility card lays out its content only near the viewport.
  yield* Effect.promise(() =>
    expect(async () => {
      await scrollToElement(card, "start");
      await expect(card.locator(content).first()).toBeVisible();
    }).toPass({ timeout: revealTimeoutMilliseconds })
  );
  return card;
});

/**
 * Reveals the animated lab, starts it with its play toggle, named `play` in the
 * page's locale, and waits until it has moved past its first generation. The
 * lab waits still until a press, and the server renders the first generation,
 * so only a committed React tree runs the press that advances it; from then on
 * the lab and the lesson around it are the elements React keeps. The lab
 * advances only while it is in view, so each attempt scrolls to it first, and
 * presses play only while the toggle is not already pressed.
 */
export const revealLab = Effect.fn("NakafaE2E.revealVisualLab")(function* (
  page: Page,
  play: string
) {
  const card = yield* revealCard(page, BACTERIA_SCENE);
  const toggle = card.getByRole("button", { exact: true, name: play });
  yield* Effect.promise(() =>
    expect(async () => {
      await scrollToElement(card, "start");
      // The generation is the last select of the toolbar, in every locale.
      const generation = card
        .locator(VISUAL_CARD_TOOLBAR)
        .getByRole("combobox")
        .last();
      await expect(generation).toBeVisible({
        timeout: ATTEMPT_TIMEOUT_MILLISECONDS,
      });
      if ((await toggle.getAttribute("aria-pressed")) !== "true") {
        await toggle.click();
      }
      await expect(generation).not.toHaveText(FIRST_GENERATION, {
        timeout: ATTEMPT_TIMEOUT_MILLISECONDS,
      });
    }).toPass({ timeout: revealTimeoutMilliseconds })
  );
  return card;
});

/** Reveals a card's deferred 3D scene and waits for its canvas to settle. */
export const revealScene = Effect.fn("NakafaE2E.revealVisualScene")(function* (
  page: Page,
  index = 0
) {
  const card = yield* revealCard(page, MATH_SCENE, index);
  const canvas = card.locator(`${MATH_SCENE} canvas`);
  yield* Effect.promise(() =>
    scrollToElement(card.locator(MATH_SCENE), "start")
  );
  yield* revealDrawnScene(card.locator(MATH_SCENE));
  yield* waitForStableCanvas(canvas);
  return { canvas, card };
});

/**
 * Centers the card's action in the viewport, clear of the sticky bar at the
 * bottom of a phone screen, so clicking it scrolls nothing, and returns it.
 */
export const revealAction = Effect.fn("NakafaE2E.revealVisualAction")(
  function* (card: Locator, fullscreen: string) {
    const action = card.getByRole("button", { exact: true, name: fullscreen });
    yield* Effect.promise(() => scrollToElement(action, "center"));
    return action;
  }
);

/**
 * Opens the menu at the end of the card's actions band, through its button
 * named `more`, and returns the menu's item named `name`. The menu opens
 * outside the card, above the page, so the item is found on the page.
 */
export const revealMenuItem = Effect.fn("NakafaE2E.revealVisualMenuItem")(
  function* (
    card: Locator,
    more: string,
    name: string,
    role: "menuitem" | "menuitemcheckbox" = "menuitem"
  ) {
    const trigger = card.getByRole("button", { exact: true, name: more });
    yield* Effect.promise(async () => {
      await scrollToElement(trigger, "center");
      await trigger.click();
    });
    return card.page().getByRole(role, { exact: true, name });
  }
);

/**
 * Reads where the card's slot sits in the page, and the viewport it is laid out
 * in. Anything above the slot that moved, or a slot that lost the card's
 * height, moves the slot's box or the page's scroll. What stands below it is
 * left out: a visual card further down that the reader has not neared yet
 * stands in at its fallback height (`content-auto-card`) until it is first
 * drawn, and drawing it then changes nothing above.
 */
export function readPlacement(card: Locator) {
  return card.evaluate(
    (element, visualCard) => ({
      scrollY: window.scrollY,
      slot: element.closest(visualCard)?.getBoundingClientRect().toJSON(),
      viewport: { height: window.innerHeight, width: window.innerWidth },
    }),
    VISUAL_CARD
  );
}

/**
 * Expects the page behind a card that fills the screen to keep its layout and
 * the card's slot, also where the root's scrollbar gutters closed: nothing the
 * page does may move them. Only the browser can resize the viewport, as a
 * desktop window grows to its screen for the Fullscreen API, and the page then
 * lays out at that size like any resized window. So a new viewport is allowed
 * only while an element is full screen, and the card's return to its slot is
 * checked exactly in every case.
 */
export async function expectPlacementKept(
  card: Locator,
  placement: Awaited<ReturnType<typeof readPlacement>>
) {
  const current = await readPlacement(card);
  const resized =
    current.viewport.width !== placement.viewport.width ||
    current.viewport.height !== placement.viewport.height;
  if (!resized) {
    expect(current).toEqual(placement);
    return;
  }
  expect(await card.evaluate(() => document.fullscreenElement !== null)).toBe(
    true
  );
}

/**
 * Reads how the card is presented. A card that fills the screen covers the
 * viewport edge to edge, also where the root reserves scrollbar gutters, such
 * as on Linux and Windows. It is the topmost element at every corner and at
 * its last band, and that band sits at the bottom because the body took the
 * free height, so the card never scrolls. The page behind is inert when every
 * link and button outside the card sits in an inert subtree.
 */
export function readPresentation(card: Locator) {
  return card.evaluate((element) => {
    const bounds = element.getBoundingClientRect();
    // The last band, the footer or the actions, closes the card.
    const footer = element.lastElementChild;
    const paddingBottom = Number.parseFloat(
      getComputedStyle(element).paddingBottom
    );
    const footerGap =
      bounds.bottom -
      paddingBottom -
      (footer?.getBoundingClientRect().bottom ?? 0);
    const outside = Array.from(
      document.querySelectorAll("a[href], button")
    ).filter((control) => !element.contains(control));
    const footerBounds = footer?.getBoundingClientRect();
    // The corners, and the footer where a phone's sticky bar would sit.
    const probes = [
      [2, 2],
      [window.innerWidth - 3, 2],
      [2, window.innerHeight - 3],
      [window.innerWidth - 3, window.innerHeight - 3],
      ...(footerBounds
        ? [
            [
              footerBounds.left + footerBounds.width / 2,
              footerBounds.top + footerBounds.height / 2,
            ],
          ]
        : []),
    ];
    return {
      covers:
        bounds.left === 0 &&
        bounds.top === 0 &&
        bounds.width === window.innerWidth &&
        bounds.height === window.innerHeight,
      fills:
        Math.abs(footerGap) <= 1 &&
        element.scrollHeight <= element.clientHeight,
      focusInside: element.contains(document.activeElement),
      fullscreen: document.fullscreenElement === element,
      pageInert:
        outside.length > 0 &&
        outside.every((control) => control.closest("[inert]") !== null),
      position: getComputedStyle(element).position,
      scrollLocked: document.documentElement.style.overflow === "hidden",
      topmost:
        footerBounds !== undefined &&
        probes.every(([x, y]) =>
          element.contains(document.elementFromPoint(x, y))
        ),
    };
  });
}

/** Reads the height of the card's scene frame. */
export function readSceneHeight(card: Locator) {
  return card
    .locator('[data-slot="visual-card-body"]')
    .first()
    .evaluate((element) => element.getBoundingClientRect().height);
}

/** Expects the card back in its slot, with focus on its action. */
export const expectReturned = Effect.fn("NakafaE2E.expectVisualReturned")(
  function* (
    card: Locator,
    action: Locator,
    placement: Awaited<ReturnType<typeof readPlacement>>
  ) {
    yield* Effect.promise(async () => {
      await expect(action).toHaveAttribute("aria-pressed", "false");
      await expect(action).toBeFocused();
      await expect
        .poll(() => readPresentation(card))
        .toMatchObject({
          fullscreen: false,
          pageInert: false,
          position: "static",
          scrollLocked: false,
        });
      await expect.poll(() => readPlacement(card)).toEqual(placement);
    });
  }
);

/**
 * Reads a layout shift once it stops changing. Content below the fold can
 * still settle after load, so a session compares settled readings taken
 * around it.
 */
function settleLayoutShift(
  page: Page,
  read: (page: Page) => ReturnType<typeof readCumulativeLayoutShift>
) {
  return Effect.gen(function* () {
    // Only the last SETTLED_READINGS readings decide when the page settles.
    let readings = [yield* read(page)];
    for (
      let attempt = 0;
      attempt < SETTLE_ATTEMPTS &&
      (readings.length < SETTLED_READINGS ||
        Option.getOrUndefined(Arr.last(readings)) !==
          Option.getOrUndefined(
            Arr.get(readings, readings.length - SETTLED_READINGS)
          ));
      attempt += 1
    ) {
      yield* Effect.sleep(Duration.millis(500));
      const reading = yield* read(page);
      readings = Arr.takeRight(Arr.append(readings, reading), SETTLED_READINGS);
    }
    return Option.getOrElse(Arr.last(readings), () => 0);
  });
}

/** Reads the cumulative layout shift of the whole page once it stops changing. */
const readSettledLayoutShift = Effect.fn(
  "NakafaE2E.readSettledVisualLayoutShift"
)((page: Page) => settleLayoutShift(page, readCumulativeLayoutShift));

/**
 * Reads the layout shift of the page around its visual cards once it stops
 * changing. The card's own contents move when it changes presentation, so
 * they are not the page's.
 */
export const readSettledPageShift = Effect.fn(
  "NakafaE2E.readSettledVisualPageShift"
)((page: Page) => settleLayoutShift(page, readPageLayoutShift));

/**
 * Expects the session since `before` to add no layout shift to the page around
 * the card that the learner did not cause: the card's slot holds the page
 * while the card is away.
 */
export const expectNoPageShift = Effect.fn("NakafaE2E.expectNoVisualPageShift")(
  function* (page: Page, before: number) {
    const after = yield* readSettledPageShift(page);
    yield* Effect.sync(() => expect(after).toBe(before));
  }
);

/**
 * Lets the started lab grow through every generation with no further press
 * and expects it to move nothing on the page: a count that gets wider, or the
 * option the growth reaches, would shift the layout with no input to explain
 * it. Its play toggle, named `play`, stays in its place throughout.
 */
export const expectLabStill = Effect.fn("NakafaE2E.expectVisualLabStill")(
  function* (page: Page, card: Locator, play: string) {
    const before = yield* readSettledLayoutShift(page);
    yield* Effect.promise(() =>
      expect(async () => {
        await scrollToElement(card, "start");
        await expect(
          card.getByRole("button", { exact: true, name: play })
        ).toBeVisible({ timeout: ATTEMPT_TIMEOUT_MILLISECONDS });
      }).toPass({ timeout: revealTimeoutMilliseconds })
    );
    const after = yield* readSettledLayoutShift(page);
    yield* Effect.sync(() => expect(after).toBe(before));
  }
);
