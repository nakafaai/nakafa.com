import type { BrowserContextOptions, Locator, Page } from "@playwright/test";
import { expect, test } from "@playwright/test";
import app from "@repo/internationalization/dictionaries/en.json" with {
  type: "json",
};
import { Array as Arr, DateTime, Effect } from "effect";
import { pictureOf } from "@/e2e/support/attachment";
import {
  commentRow,
  openComments,
  openComposer,
  postComment,
} from "@/e2e/support/comments";
import { withBrowserContext } from "@/e2e/support/context";
import { expectSymmetric } from "@/e2e/support/symmetry";
import { readinessTimeoutMilliseconds } from "@/e2e/support/timeout";

/** The names of the composer's controls, in English. */
const NAMES = {
  bold: app.Editor.bold,
  bullets: app.Editor.bullets,
  code: app.Common.code,
  editLabel: app.Comments["edit-label"],
  emoji: app.Common.emoji,
  formula: app.Editor.formula,
  italic: app.Editor.italic,
  link: app.Common.link,
  numbers: app.Editor.numbers,
  photoAdd: app.Comments["photo-add"],
  placeholder: app.Comments["add-comment-placeholder"],
} as const;

/** The name of a photo of a comment, whichever its number. */
const PHOTO = /^Photo/u;

/** A comment's text that no earlier run wrote, so no row of another run matches it. */
const stamped = (words: string) =>
  `${words} ${DateTime.toEpochMillis(DateTime.nowUnsafe())}`;

/** The browser context of one learner, with service workers out of the way. */
const optionsOf = (origin: string): BrowserContextOptions => ({
  baseURL: origin,
  serviceWorkers: "block",
});

/** The frame of the composer whose text `field` is: the text over its bar. */
const frameOf = (field: Locator) =>
  field.locator("xpath=ancestor::*[@data-slot='input-group'][1]");

/** The open emoji chooser. */
const chooser = (page: Page) =>
  page.locator('[data-slot="popover-content"][data-open]').filter({
    has: page.getByRole("heading", { name: NAMES.emoji, exact: true }),
  });

/** Opens the list's own composer and waits for the focus in its text. */
async function openListComposer(page: Page) {
  await page
    .getByRole("button", { name: NAMES.placeholder, exact: true })
    .first()
    .click();
  await expect(openComposer(page)).toBeFocused();
}

/** Picks the first emoji the chooser of `frame` finds for `search`, typed after a press on its search field. */
async function pickEmoji(page: Page, frame: Locator, search: string) {
  await frame.getByRole("button", { name: NAMES.emoji, exact: true }).click();
  await expect(chooser(page)).toBeVisible({
    timeout: readinessTimeoutMilliseconds,
  });
  // A press on the chooser's own search keeps it open: the composer around it must not take the focus back.
  const field = chooser(page)
    .getByRole("searchbox")
    .or(chooser(page).getByRole("textbox"));
  await field.first().click();
  await expect(chooser(page)).toBeVisible();
  await expect(field.first()).toBeFocused();
  await page.keyboard.type(search);
  await page.keyboard.press("Enter");
  await expect(chooser(page)).toHaveCount(0);
}

/** Adds a drawn photo to the composer of `frame` through its photo control, and waits until it uploaded. */
async function addPhoto(page: Page, frame: Locator, name: string) {
  const file = await Effect.runPromise(
    pictureOf(page, name, { height: 30, ink: true, width: 40 })
  );
  const chooserOpened = page.waitForEvent("filechooser");
  await frame
    .getByRole("button", { name: NAMES.photoAdd, exact: true })
    .click();
  await (await chooserOpened).setFiles(file);
}

/**
 * Holds the bar of the composer whose text is `field` at one width: the formats on one line inside the frame, the
 * actions on one line at its end, and one inset from the frame's edges at its start, end and bottom.
 */
async function expectEvenBar(field: Locator, width: number) {
  const frame = frameOf(field);
  await field.scrollIntoViewIfNeeded();
  const box = await frame.boundingBox();
  const send = await frame
    .getByRole("button", { name: app.Common.send, exact: true })
    .boundingBox();
  const emoji = await frame
    .getByRole("button", { name: NAMES.emoji, exact: true })
    .boundingBox();
  const bold = await frame
    .getByRole("button", { name: NAMES.bold, exact: true })
    .boundingBox();
  const link = await frame
    .getByRole("button", { name: NAMES.link, exact: true })
    .boundingBox();
  expect(box && send && emoji && bold && link).toBeTruthy();
  if (!(box && send && emoji && bold && link)) {
    return;
  }
  // The formats scroll inside the frame when it is narrower than they are, and never spill out.
  const formats = await frame
    .locator('[data-slot="button-group"]')
    .boundingBox();
  expect(
    formats !== null && formats.x + formats.width <= box.x + box.width,
    `${width}px: formats inside the frame`
  ).toBe(true);
  // The formats keep one line, and the actions stand together on one line at the frame's end.
  expect(
    Math.abs(link.y - bold.y),
    `${width}px: formats on one line`
  ).toBeLessThanOrEqual(1);
  expect(
    Math.abs(send.y - emoji.y),
    `${width}px: actions on one line`
  ).toBeLessThanOrEqual(1);
  // One inset on the bar's edges: the Send button stands as far from the frame's end as from its bottom.
  const end = box.x + box.width - (send.x + send.width);
  const bottom = box.y + box.height - (send.y + send.height);
  expect(Math.abs(end - bottom), `${width}px: Send inset`).toBeLessThanOrEqual(
    1.5
  );
  expect(
    Math.abs(bold.x - box.x - end),
    `${width}px: start inset`
  ).toBeLessThanOrEqual(1.5);
}

test("every control of a comment's composer works: each format, a link, the emoji chooser and its search, a photo, and Send", async ({
  baseURL,
  browser,
}) => {
  const origin = baseURL ?? "";
  await Effect.runPromise(
    withBrowserContext(browser, optionsOf(origin), (context) =>
      Effect.gen(function* () {
        const page = yield* Effect.promise(() => context.newPage());
        yield* openComments(page, origin);
        yield* Effect.promise(async () => {
          await openListComposer(page);
          const field = openComposer(page);
          const frame = frameOf(field);

          for (const name of [
            NAMES.bold,
            NAMES.italic,
            NAMES.code,
            NAMES.bullets,
            NAMES.numbers,
          ]) {
            const control = frame.getByRole("button", { name, exact: true });
            await control.click();
            await expect(control, `${name} turns on`).toHaveAttribute(
              "aria-pressed",
              "true"
            );
            await control.click();
            await expect(control, `${name} turns off`).toHaveAttribute(
              "aria-pressed",
              "false"
            );
          }

          await frame
            .getByRole("button", { name: NAMES.formula, exact: true })
            .click();
          await expect(
            page.getByRole("button", { name: "LaTeX" })
          ).toBeVisible();
          await page.keyboard.press("Escape");
          await field.press("ControlOrMeta+a");
          await field.press("Backspace");

          // A typed address becomes a link once a space follows it.
          await field.pressSequentially("nakafa.com ");
          await expect(
            field.getByRole("link", { name: "nakafa.com", exact: true })
          ).toHaveAttribute("href", "https://nakafa.com");
          await field.press("ControlOrMeta+a");
          await field.press("Backspace");

          // The link's field takes a press: the composer around it must not take the focus back.
          await field.pressSequentially("Nakafa");
          await field.press("ControlOrMeta+a");
          await frame
            .getByRole("button", { name: NAMES.link, exact: true })
            .click();
          const address = page.getByRole("textbox", {
            name: NAMES.link,
            exact: true,
          });
          await address.click();
          await expect(address).toBeFocused();
          await address.fill("nakafa.com");
          await address.press("Enter");
          await expect(
            field.getByRole("link", { name: "Nakafa" })
          ).toHaveAttribute("href", "https://nakafa.com");

          await field.press("End");
          await pickEmoji(page, frame, "grinning");
          // The emoji goes in at the caret, after the link and in its paragraph.
          await expect(field).toHaveText("Nakafa😀");
          await expect(field.locator("p")).toHaveCount(1);
          // The link ends where its text ends: the emoji stands after it.
          await expect(field.getByRole("link")).toHaveText("Nakafa");

          await addPhoto(page, frame, "garis.png");
          const send = frame.getByRole("button", {
            name: app.Common.send,
            exact: true,
          });
          await expect(send).toBeEnabled({
            timeout: readinessTimeoutMilliseconds,
          });
          await send.click();
          const row = page.locator("div[id]").filter({
            has: page.getByRole("link", { name: "Nakafa", exact: true }),
          });
          await expect(row.first()).toContainText("😀", {
            timeout: readinessTimeoutMilliseconds,
          });
          await expect(
            row.first().getByRole("img", { name: "Photo 1" })
          ).toBeVisible();
        });
      })
    )
  );
});

test("an edit is the composer of the comment: it keeps or drops the comment's photos, adds an emoji and a photo, and Save shows them at once", async ({
  baseURL,
  browser,
}) => {
  const origin = baseURL ?? "";
  const words = stamped("Edit me");
  await Effect.runPromise(
    withBrowserContext(browser, optionsOf(origin), (context) =>
      Effect.gen(function* () {
        const page = yield* Effect.promise(() => context.newPage());
        yield* openComments(page, origin);
        yield* Effect.promise(async () => {
          await openListComposer(page);
          const composer = frameOf(openComposer(page));
          await openComposer(page).fill(words);
          await addPhoto(page, composer, "first.png");
          await expect(
            composer.getByRole("button", { name: app.Common.send, exact: true })
          ).toBeEnabled({ timeout: readinessTimeoutMilliseconds });
          await composer
            .getByRole("button", { name: app.Common.send, exact: true })
            .click();
          const row = commentRow(page, words);
          await expect(row.getByRole("img", { name: "Photo 1" })).toBeVisible({
            timeout: readinessTimeoutMilliseconds,
          });

          await row
            .getByRole("button", {
              name: app.Common["more-actions"],
              exact: true,
            })
            .click();
          await page.getByRole("menuitem", { name: app.Common.edit }).click();
          const field = page.getByRole("textbox", { name: NAMES.editLabel });
          await expect(field).toBeFocused();
          await expect(field).toHaveText(words);
          const frame = frameOf(field);
          await expect(
            frame.getByRole("button", { name: NAMES.emoji, exact: true })
          ).toBeVisible();
          await expect(
            frame.getByRole("button", { name: NAMES.photoAdd, exact: true })
          ).toBeVisible();

          // The edit starts with the comment's photo, which it can drop, and takes a new one.
          const tray = page.getByRole("list").filter({
            has: page.getByRole("img", { name: "Photo 1" }),
          });
          await page
            .getByRole("button", { name: "Remove Photo 1", exact: true })
            .click();
          await expect(tray).toHaveCount(0);
          await addPhoto(page, frame, "second.png");
          await field.press("End");
          await pickEmoji(page, frame, "grinning");
          const save = frame.getByRole("button", {
            name: app.Common.save,
            exact: true,
          });
          await expect(save).toBeEnabled({
            timeout: readinessTimeoutMilliseconds,
          });
          await save.click();

          const edited = page.locator("div[id]").filter({
            has: page.getByText(`${words}😀`, { exact: true }),
          });
          await expect(edited).toContainText(app.Comments.edited);
          await expect(edited.getByRole("img", { name: PHOTO })).toHaveCount(1);

          await page.reload();
          await page.locator("footer:has(#comments)").scrollIntoViewIfNeeded();
          const saved = page.locator("div[id]").filter({
            has: page.getByText(`${words}😀`, { exact: true }),
          });
          await expect(saved.getByRole("img", { name: "Photo 1" })).toBeVisible(
            {
              timeout: readinessTimeoutMilliseconds,
            }
          );
          await expect(saved.getByRole("img", { name: PHOTO })).toHaveCount(1);

          // Cancel leaves the comment as it was.
          await saved
            .getByRole("button", {
              name: app.Common["more-actions"],
              exact: true,
            })
            .click();
          await page.getByRole("menuitem", { name: app.Common.edit }).click();
          await page
            .getByRole("textbox", { name: NAMES.editLabel })
            .fill("Gone");
          await page
            .getByRole("button", { name: app.Common.cancel, exact: true })
            .click();
          await expect(saved).toContainText(`${words}😀`);
        });
      })
    )
  );
});

test("the composer stands even and whole at every width: the list's, a reply's and an edit's, its actions never squeezed beside the formats", async ({
  baseURL,
  browser,
}) => {
  const origin = baseURL ?? "";
  const words = stamped("Layout");
  await Effect.runPromise(
    withBrowserContext(browser, optionsOf(origin), (context) =>
      Effect.gen(function* () {
        const page = yield* Effect.promise(() => context.newPage());
        yield* openComments(page, origin);
        yield* Effect.promise(async () => {
          await postComment(page, words);
          for (const width of [320, 390, 768, 1280]) {
            await page.setViewportSize({ height: 900, width });
            await commentRow(page, words)
              .getByRole("button", { name: app.Common.reply, exact: true })
              .first()
              .click();
            const fields = page.getByRole("textbox", {
              name: NAMES.placeholder,
            });
            await expect(fields).toHaveCount(2);
            for (const field of await fields.all()) {
              await expectEvenBar(field, width);
            }
            await expectSymmetric(
              page,
              `${width}px composers`,
              "footer:has(#comments) [data-slot='input-group']"
            );
            await page.keyboard.press("Escape");
          }

          await page.setViewportSize({ height: 900, width: 320 });
          await commentRow(page, words)
            .getByRole("button", {
              name: app.Common["more-actions"],
              exact: true,
            })
            .click();
          await page.getByRole("menuitem", { name: app.Common.edit }).click();
          const frame = frameOf(
            page.getByRole("textbox", { name: NAMES.editLabel })
          );
          const save = await frame
            .getByRole("button", { name: app.Common.save, exact: true })
            .boundingBox();
          const cancel = await frame
            .getByRole("button", { name: app.Common.cancel, exact: true })
            .boundingBox();
          const box = await frame.boundingBox();
          expect(save && cancel && box).toBeTruthy();
          if (save && cancel && box) {
            expect(
              Math.abs(save.y - cancel.y),
              "the edit's actions share a line"
            ).toBeLessThanOrEqual(1);
            expect(save.x + save.width).toBeLessThanOrEqual(box.x + box.width);
          }
          expect(
            Arr.length(await frame.getByRole("button").all())
          ).toBeGreaterThanOrEqual(11);
          await expectSymmetric(
            page,
            "320px edit",
            "footer:has(#comments) [data-slot='input-group']"
          );
        });
      })
    )
  );
});
