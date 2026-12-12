import type { Page } from "@playwright/test";
import { expect, test } from "@playwright/test";
import en from "@repo/internationalization/dictionaries/en.json" with {
  type: "json",
};
import { Effect } from "effect";
import { withObservedPageErrors } from "@/e2e/support/observe";
import { CARD } from "@/e2e/support/selector";
import { revealTimeoutMilliseconds } from "@/e2e/support/timeout";

/** A lesson whose bacterial growth card shows its colony under a microscope. */
const EXPONENT_ROUTE =
  "/en/subjects/mathematics/exponential-logarithm/basic-concept";
/** The readout the card keeps on its body, the count of bacteria it shows. */
const COUNT = "[data-bacteria-count]";
/** The pooled scene frame of the card, which reads `drawn` once the dish is on screen. */
const SCENE = "[data-scene-state]";
/** How long a paused dish must hold still: longer than a generation takes at 1x. */
const HOLD_MILLISECONDS = 3000;

const expectColonyGrows = Effect.fn("NakafaE2E.expectColonyGrows")(function* (
  page: Page
) {
  const response = yield* Effect.promise(() =>
    page.goto(EXPONENT_ROUTE, { waitUntil: "domcontentloaded" })
  );
  yield* Effect.sync(() => expect(response?.ok()).toBe(true));
  const card = page
    .locator(CARD)
    .filter({ has: page.locator(COUNT) })
    .first();
  // Scroll until the card nears the screen, which mounts its scene and draws the dish.
  yield* Effect.promise(() =>
    expect(async () => {
      await page.mouse.wheel(0, 600);
      await card.scrollIntoViewIfNeeded();
      await expect(card.locator(SCENE).first()).toHaveAttribute(
        "data-scene-state",
        "drawn",
        { timeout: 1000 }
      );
    }).toPass({ timeout: revealTimeoutMilliseconds })
  );
  // The dish waits for Play, holding the generation the reader chose.
  const play = card.getByRole("button", { exact: true, name: en.Common.play });
  yield* Effect.promise(() =>
    expect(play).toHaveAttribute("aria-pressed", "false")
  );
  const first = yield* Effect.promise(() =>
    card.locator(COUNT).getAttribute("data-bacteria-count")
  );
  // Playing grows the colony: its cells divide and the count changes.
  yield* Effect.promise(() => play.click());
  yield* Effect.promise(() =>
    expect(play).toHaveAttribute("aria-pressed", "true")
  );
  yield* Effect.promise(() =>
    expect(card.locator(COUNT)).not.toHaveAttribute(
      "data-bacteria-count",
      first ?? "",
      { timeout: revealTimeoutMilliseconds }
    )
  );
  // Pressing the toggle again pauses, which holds the dish where it stands.
  yield* Effect.promise(() => play.click());
  yield* Effect.promise(() =>
    expect(play).toHaveAttribute("aria-pressed", "false")
  );
  const held = yield* Effect.promise(() =>
    card.locator(COUNT).getAttribute("data-bacteria-count")
  );
  yield* Effect.promise(() => page.waitForTimeout(HOLD_MILLISECONDS));
  yield* Effect.promise(() =>
    expect(card.locator(COUNT)).toHaveAttribute(
      "data-bacteria-count",
      held ?? ""
    )
  );
});

test.describe("lesson colony", () => {
  test.use({ viewport: { height: 900, width: 1440 } });

  test("the bacterial growth dish draws its colony, grows while playing, and holds when paused", async ({
    page,
  }) => {
    await Effect.runPromise(
      withObservedPageErrors(page, expectColonyGrows(page))
    );
  });
});
