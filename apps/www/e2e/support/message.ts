import type { Locator } from "@playwright/test";
import { expect } from "@playwright/test";

/**
 * Shows a forum message's toolbar as its reader does: a pointer resting on the row, or, on a touch screen, which has
 * no hover, a tap on the row's empty lower corner opposite its bubble, which focuses the row and so shows its toolbar.
 * The tap stays clear of the bubble, the thread's row, and the toolbar floating over the row's upper edge; if the
 * toolbar is already open and interactive (for instance when a closed dialog returned focus to it), it stays open.
 */
export async function reachMessage(row: Locator) {
  const touch = await row
    .page()
    .evaluate(() => matchMedia("(hover: none)").matches);
  if (!touch) {
    await row.hover();
    return;
  }
  const toolbar = row.locator('[role="toolbar"][data-slot="button-group"]');
  const open = await toolbar.evaluate((element) => {
    const style = getComputedStyle(element);
    return style.opacity === "1" && style.pointerEvents !== "none";
  });
  if (open) {
    return;
  }
  const box = await row.boundingBox();
  expect(box, "the message row has a box to tap").not.toBeNull();
  if (box === null) {
    return;
  }
  const own = (await row.getAttribute("data-align")) === "end";
  // Stay inside the row's 16 px rounded corners (`rounded-2xl`) and below the `-top-4` toolbar.
  await row.tap({
    position: {
      x: own ? 12 : box.width - 12,
      y: Math.max(box.height - 12, box.height / 2),
    },
  });
  await expect(toolbar).toHaveCSS("opacity", "1");
}
