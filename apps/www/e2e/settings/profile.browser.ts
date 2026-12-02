import type { Page } from "@playwright/test";
import { expect, test } from "@playwright/test";
import { BIO_MAX_LENGTH } from "@repo/backend/confect/users/bio";
import app from "@repo/internationalization/dictionaries/en.json" with {
  type: "json",
};
import { MAIN_DOMAIN } from "@repo/site/domains";
import { Array as Arr, Effect, HashSet, Schema } from "effect";
import { animalMarkup, drawnAnimal, sidebarAvatar } from "@/e2e/support/avatar";
import { openChatPage, runOnPage } from "@/e2e/support/chat";
import { waitForLoadsSettled } from "@/e2e/support/quiet";
import { appRoutes } from "@/e2e/support/route";
import { readinessTimeoutMilliseconds } from "@/e2e/support/timeout";

/** The query that tells whether a username can be taken. */
const CHECK_USERNAME = "users/queries:checkUsername";

/** The username field, which the form labels with the word Username. */
function usernameField(page: Page) {
  return page.getByRole("textbox", { name: app.Auth.username });
}

/** What the page recorded while a name was typed: how often the answer emptied, and each height of the form. */
const AnswerLine = Schema.Struct({
  emptied: Schema.Finite,
  heights: Schema.Array(Schema.Finite),
});

/**
 * Records, in the page, each time the username field is left without an
 * answer under it, and each height its form takes.
 */
function watchAnswerLine(form: HTMLElement) {
  const answer =
    '[data-slot="field"] [data-slot="field-error"], [data-slot="field"] [data-slot="field-description"]';
  const record = {
    emptied: 0,
    heights: [Math.round(form.getBoundingClientRect().height)],
  };
  Object.assign(window, { nakafaAnswerLine: record });
  new MutationObserver(() => {
    if (form.querySelector(answer) === null) {
      record.emptied += 1;
    }
  }).observe(form, { characterData: true, childList: true, subtree: true });
  new ResizeObserver(() => {
    record.heights.push(Math.round(form.getBoundingClientRect().height));
  }).observe(form);
}

/** The bio field, which the form labels with the word Bio. */
function bioField(page: Page) {
  return page.getByRole("textbox", { name: app.Auth.bio });
}

/** The sentence under the bio field that says why a bio over the limit cannot be saved. */
function bioTooLongAlert(page: Page) {
  return page
    .getByRole("alert")
    .getByText(app.Auth["bio-too-long"], { exact: true });
}

test("a learner shuffles the animal in settings, and the account button and the profile draw it", async ({
  baseURL,
  page,
}) => {
  await runOnPage(page, baseURL, (origin) =>
    Effect.gen(function* () {
      const { learner } = yield* openChatPage(page, origin);
      const shuffle = page.getByRole("button", {
        name: app.Auth["animal-shuffle"],
      });

      yield* Effect.promise(async () => {
        await page.goto(appRoutes.settings);
        await expect(shuffle).toBeVisible({
          timeout: readinessTimeoutMilliseconds,
        });
        const before = await animalMarkup(sidebarAvatar(page));
        await shuffle.click();

        // A shuffle shows another animal at once, and never the one that showed.
        await expect
          .poll(() => animalMarkup(sidebarAvatar(page)), {
            timeout: readinessTimeoutMilliseconds,
          })
          .not.toBe(before);
        const shuffled = await animalMarkup(sidebarAvatar(page));

        // The shuffle is stored, which a second tab shows once it loads the page. This
        // tab stays where it is: a navigation here would cut the shuffle short on its
        // way to the server, and the reloads would never store it.
        const stored = await page.context().newPage();
        await expect(async () => {
          await stored.goto(appRoutes.settings);
          expect(await animalMarkup(sidebarAvatar(stored))).toBe(shuffled);
        }).toPass({ timeout: readinessTimeoutMilliseconds });

        // The profile draws the same animal.
        await stored.goto(`/en/@${learner.username}`);
        const header = stored
          .locator("main header")
          .locator('[data-slot="avatar"]');
        expect((await drawnAnimal(header)).markup).toBe(shuffled);
        await stored.close();
      });
    })
  );
});

test("a learner takes a new username in settings: a taken or invalid name says why, the new address opens the profile, and the old one is not found", async ({
  baseURL,
  page,
}) => {
  await runOnPage(page, baseURL, (origin) =>
    Effect.gen(function* () {
      const { changes, learner } = yield* openChatPage(page, origin);
      // The account's id is a unique string of letters and digits, so the name
      // is unique too, and it starts with a letter.
      const renamed = `pelajar${learner.userId.slice(-12)}`;
      const form = page.locator("#user-settings-username-form");
      const save = form.getByRole("button", { name: app.Common.save });

      yield* Effect.promise(async () => {
        await page.goto(appRoutes.settings);
        await expect(usernameField(page)).toHaveAttribute(
          "placeholder",
          app.Auth["username-placeholder"]
        );
        await usernameField(page).fill("1abc");
        await expect(
          page.getByText(app.Auth["username-letter-first"], { exact: true })
        ).toBeVisible({ timeout: readinessTimeoutMilliseconds });
        await expect(save).toBeDisabled();
        // The check needs the session, so the page asks for it once it has signed in.
        expect(changes.askedSignedOut(CHECK_USERNAME)).toBe(false);

        await usernameField(page).fill(renamed);
        await expect(
          page.getByText(app.Auth["username-available"], { exact: true })
        ).toBeVisible({ timeout: readinessTimeoutMilliseconds });
        await expect(
          page.getByText(app.Auth["username-footer"], { exact: true })
        ).toBeVisible();
        await expect(save).toBeEnabled();
        await save.click();

        // The new address answers once the change is stored.
        await expect(async () => {
          const answer = await page.request.get(`${origin}/en/@${renamed}`);
          expect(answer.status()).toBe(200);
        }).toPass({ timeout: readinessTimeoutMilliseconds });
        const profile = await page.goto(`/en/@${renamed}`);
        expect(profile?.status()).toBe(200);
        await expect(
          page.getByText(`@${renamed}`, { exact: true })
        ).toBeVisible();

        // The old address stops working at once.
        const old = await page.request.get(`${origin}/en/@${learner.username}`);
        expect(old.status()).toBe(404);

        await waitForLoadsSettled(page);
        await page.goto(appRoutes.settings);
        const address = `${MAIN_DOMAIN}/@${renamed}`;
        await expect(
          page.getByText(
            app.Auth["username-description"].replace("{address}", address),
            { exact: true }
          )
        ).toBeVisible({ timeout: readinessTimeoutMilliseconds });
      });
    })
  );
});

test("a learner typing a new username keeps the last answer under the field until the typed name has its own", async ({
  baseURL,
  page,
}) => {
  await runOnPage(page, baseURL, (origin) =>
    Effect.gen(function* () {
      const { learner } = yield* openChatPage(page, origin);
      const renamed = `pelajar${learner.userId.slice(-12)}`;
      const form = page.locator("#user-settings-username-form");

      yield* Effect.promise(async () => {
        await page.goto(appRoutes.settings);
        await usernameField(page).fill("1abc");
        await expect(
          page.getByText(app.Auth["username-letter-first"], { exact: true })
        ).toBeVisible({ timeout: readinessTimeoutMilliseconds });
        await form.evaluate(watchAnswerLine);

        // Each keystroke changes the name before the check can answer it, so
        // the refusal stays until the typed name's own answer replaces it.
        await usernameField(page).press("ControlOrMeta+a");
        await usernameField(page).pressSequentially(renamed, { delay: 40 });
        await expect(
          page.getByText(app.Auth["username-available"], { exact: true })
        ).toBeVisible({ timeout: readinessTimeoutMilliseconds });
      });
      const line = yield* Effect.promise(() =>
        page.evaluate(() => Reflect.get(window, "nakafaAnswerLine"))
      ).pipe(Effect.flatMap(Schema.decodeUnknownEffect(AnswerLine)));
      yield* Effect.sync(() => {
        expect(line.emptied).toBe(0);
        HashSet.fromIterable(line.heights).pipe(HashSet.size, expect).toBe(1);
      });
    })
  );
});

test("a learner writes a bio in settings, the profile shows it, and clearing it removes it", async ({
  baseURL,
  page,
}) => {
  const bio = "Belajar sambil ngopi.";
  await runOnPage(page, baseURL, (origin) =>
    Effect.gen(function* () {
      const { learner } = yield* openChatPage(page, origin);
      const profile = `/en/@${learner.username}`;
      const form = page.locator("#user-settings-bio-form");
      const save = form.getByRole("button", { name: app.Common.save });

      yield* Effect.promise(async () => {
        await page.goto(appRoutes.settings);
        // A bio over the limit says why in the footer, in place of its sentence
        // about Save, and cannot be saved.
        await bioField(page).fill("a".repeat(BIO_MAX_LENGTH + 1));
        await expect(bioTooLongAlert(page)).toBeVisible({
          timeout: readinessTimeoutMilliseconds,
        });
        await expect(
          form.getByText(app.Auth["bio-footer"], { exact: true })
        ).toHaveCount(0);
        await expect(save).toBeDisabled();

        // A bio that fits takes the alert away.
        await bioField(page).fill(bio);
        await expect(bioTooLongAlert(page)).toHaveCount(0);
        await expect(
          form.getByText(app.Auth["bio-footer"], { exact: true })
        ).toBeVisible({ timeout: readinessTimeoutMilliseconds });
        await expect(save).toBeEnabled({
          timeout: readinessTimeoutMilliseconds,
        });
        await save.click();

        await expect(async () => {
          const answer = await page.request.get(`${origin}${profile}`);
          expect(await answer.text()).toContain(bio);
        }).toPass({ timeout: readinessTimeoutMilliseconds });
        await page.goto(profile);
        await expect(page.getByText(bio, { exact: true })).toBeVisible({
          timeout: readinessTimeoutMilliseconds,
        });

        await waitForLoadsSettled(page);
        await page.goto(appRoutes.settings);
        await bioField(page).fill("");
        await save.click();

        await expect(async () => {
          const answer = await page.request.get(`${origin}${profile}`);
          expect(await answer.text()).not.toContain(bio);
        }).toPass({ timeout: readinessTimeoutMilliseconds });
        await page.goto(profile);
        await expect(page.getByText(bio, { exact: true })).toHaveCount(0);
      });
    })
  );
});

test("a bio of many lines shows every line on the profile", async ({
  baseURL,
  page,
}) => {
  // Ten lines, which a bio of at most 160 characters can hold.
  const bio = Arr.join(
    Arr.makeBy(10, (index) => `Line ${index + 1}`),
    "\n"
  );
  await runOnPage(page, baseURL, (origin) =>
    Effect.gen(function* () {
      const { learner } = yield* openChatPage(page, origin);
      const profile = `/en/@${learner.username}`;
      const save = page
        .locator("#user-settings-bio-form")
        .getByRole("button", { name: app.Common.save });

      yield* Effect.promise(async () => {
        await page.goto(appRoutes.settings);
        await bioField(page).fill(bio);
        await expect(save).toBeEnabled({
          timeout: readinessTimeoutMilliseconds,
        });
        await save.click();

        await expect(async () => {
          const answer = await page.request.get(`${origin}${profile}`);
          expect(await answer.text()).toContain("Line 10");
        }).toPass({ timeout: readinessTimeoutMilliseconds });
        await page.goto(profile);

        // The profile shows the whole bio under its header, one line for each line written.
        const shown = page.locator('main section [data-nakafa="paragraph"]', {
          hasText: "Line 1",
        });
        await expect(shown).toBeVisible({
          timeout: readinessTimeoutMilliseconds,
        });
        const box = await shown.evaluate((node) => ({
          clipped: node.scrollHeight > node.clientHeight,
          height: node.getBoundingClientRect().height,
          line: Number.parseFloat(getComputedStyle(node).lineHeight),
        }));
        expect(box.clipped).toBe(false);
        expect(box.height).toBeGreaterThanOrEqual(box.line * 10 - 1);
      });
    })
  );
});
