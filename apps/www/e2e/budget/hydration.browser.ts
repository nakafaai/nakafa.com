import { expect, test } from "@playwright/test";
import { pinnedRoutes } from "@/e2e/support/corpus";

/** The pages a reader most often opens: an article, a lesson, a curriculum subject and a try-out track. */
const ROUTES = [
  pinnedRoutes.article.en,
  pinnedRoutes.material.en,
  "/en/curriculum/merdeka/class-11/mathematics",
  pinnedRoutes.track.en,
];

/** How many loads of each page the measurement takes. */
const RUNS = 7;

/**
 * Keeps every event of an interaction the page sees, as Event Timing reports it:
 * the data INP is built from.
 */
function recordPresses() {
  const events: {
    delay: number;
    duration: number;
    name: string;
    processing: number;
  }[] = [];
  new PerformanceObserver((list) => {
    for (const entry of list.getEntries()) {
      const timing = entry as PerformanceEventTiming;
      if (timing.interactionId > 0) {
        events.push({
          delay: timing.processingStart - timing.startTime,
          duration: timing.duration,
          name: timing.name,
          processing: timing.processingEnd - timing.processingStart,
        });
      }
    }
  }).observe({ buffered: true, durationThreshold: 16, type: "event" });
  Reflect.set(window, "nakafaPresses", events);
}

/** Whether React has started to hydrate the document. */
const isHydrating = () =>
  Object.keys(document).some((key) => key.startsWith("__reactContainer"));

test.describe("a press while a page hydrates on a phone", () => {
  test.use({ hasTouch: true, viewport: { height: 844, width: 390 } });

  for (const route of ROUTES) {
    test(`measures ${route}`, async ({ browserName, page }) => {
      test.skip(browserName !== "chromium", "CPU throttling is Chromium's");
      test.setTimeout(600_000);
      await page.addInitScript(recordPresses);
      const cdp = await page.context().newCDPSession(page);
      await cdp.send("Emulation.setCPUThrottlingRate", { rate: 4 });
      const runs: { duration: number; processing: number }[] = [];
      for (let run = 0; run < RUNS; run += 1) {
        await page.goto(route, { waitUntil: "commit" });
        await expect
          .poll(() => page.evaluate(isHydrating), {
            intervals: [5],
            timeout: 60_000,
          })
          .toBe(true);
        await page.locator("main h1").first().tap();
        await page.waitForTimeout(4000);
        const events: { duration: number; processing: number }[] =
          await page.evaluate(() => Reflect.get(window, "nakafaPresses"));
        runs.push({
          duration: Math.max(0, ...events.map((event) => event.duration)),
          processing: Math.max(0, ...events.map((event) => event.processing)),
        });
      }
      const sorted = (values: number[]) => values.sort((a, b) => a - b);
      const durations = sorted(runs.map((run) => Math.round(run.duration)));
      const processing = sorted(runs.map((run) => Math.round(run.processing)));
      console.log(`PRESS ${JSON.stringify({ durations, processing, route })}`);
    });
  }
});
