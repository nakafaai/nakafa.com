import { expect, test } from "@playwright/test";
import { Deferred, Effect } from "effect";
import { signInLearner } from "@/e2e/support/learner";
import { createSchool, hostAddress } from "@/e2e/support/school";
import { toastSaying } from "@/e2e/support/toast";
import { waitUntilTakenOver } from "@/e2e/support/window";

/** The entry address that holds the school username form alone. */
const USERNAME_ADDRESS = /sign-in=username/u;

/** The fill of the design system's primary button. */
const PRIMARY = /(?:^|\s)bg-primary(?:\s|$)/u;
test("a signed-in learner who is not a member gets the card form at once, while the account signs out", async ({
  browser,
  baseURL,
}) => {
  const school = await Effect.runPromise(createSchool());
  const schoolHome = hostAddress(baseURL, `${school.slug}.localhost`, "/");
  const context = await browser.newContext();
  await Effect.runPromise(signInLearner(context, schoolHome));
  const page = await context.newPage();
  const released = Deferred.makeUnsafe<void>();
  await page.route("**/api/auth/signout", (route) =>
    released.pipe(
      Deferred.await,
      Effect.andThen(() => Effect.promise(() => route.continue())),
      Effect.runPromise
    )
  );
  await page.goto(schoolHome);
  const card = page.getByRole("button", { name: "Use a card" });
  await waitUntilTakenOver(card);

  await card.click();
  await expect(page.getByLabel("School username")).toBeVisible();
  await expect(page).toHaveURL(USERNAME_ADDRESS);

  // The home reads signed out only once the sign-out has answered, so the reload waits for it.
  const signedOut = page.waitForResponse("**/api/auth/signout");
  const succeed = Deferred.succeed(released, undefined);
  Effect.runSync(succeed);
  await signedOut;
  await expect(page.getByLabel("School username")).toBeVisible();
  await page.goto(schoolHome);
  await expect(
    page.getByRole("button", { name: "Continue with Google" })
  ).toBeVisible();
  await context.close();
});

test("a sign-out that fails returns the outsider to the not-member page with its toast", async ({
  browser,
  baseURL,
}) => {
  const school = await Effect.runPromise(createSchool());
  const schoolHome = hostAddress(baseURL, `${school.slug}.localhost`, "/");
  const context = await browser.newContext();
  await Effect.runPromise(signInLearner(context, schoolHome));
  const page = await context.newPage();
  await page.route("**/api/auth/signout", (route) =>
    route.fulfill({ status: 500 })
  );
  await page.goto(schoolHome);
  const switchAccount = page.getByRole("button", { name: "Switch account" });
  await waitUntilTakenOver(switchAccount);

  await switchAccount.click();

  await expect(toastSaying(page, "We could not sign you out.")).toBeVisible();
  await expect(
    page.getByRole("heading", { name: `Not a member of ${school.name}` })
  ).toBeVisible();
  await context.close();
});

test("the not-member page leads with Use a card, keeps Check again for an invite in its menu, and the card form says who signs in with one", async ({
  browser,
  baseURL,
}) => {
  const school = await Effect.runPromise(createSchool());
  const schoolHome = hostAddress(baseURL, `${school.slug}.localhost`, "/");
  const context = await browser.newContext();
  await Effect.runPromise(signInLearner(context, schoolHome));
  const page = await context.newPage();
  await page.goto(schoolHome);

  const card = page.getByRole("button", { name: "Use a card" });
  const switchAccount = page.getByRole("button", { name: "Switch account" });
  await waitUntilTakenOver(card);
  // The card is the main action; switching account is the one outlined secondary.
  await expect(card).toHaveClass(PRIMARY);
  await expect(switchAccount).not.toHaveClass(PRIMARY);
  await page.getByRole("button", { name: "More actions" }).click();
  await expect(
    page.getByRole("menuitem", { name: "Check again" })
  ).toBeVisible();
  await page.keyboard.press("Escape");

  await card.click();
  await expect(
    page.getByText("Sign in with the username and card from your admin.")
  ).toBeVisible();
  await context.close();
});
