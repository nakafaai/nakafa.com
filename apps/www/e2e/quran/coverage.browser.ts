import type { ActiveAppLocaleCode } from "@nakafa/aksara-contracts/locale";
import { ActiveAppLocaleCodeSchema } from "@nakafa/aksara-contracts/locale";
import type { Page } from "@playwright/test";
import { expect, test } from "@playwright/test";
import { Array as Arr, Effect, HashSet, Record as Rec, Schema } from "effect";
import { waitForCommittedAppRouter } from "@/e2e/support/navigation/readiness";
import { withObservedPageErrors } from "@/e2e/support/observe";
import { appRoutes, waitForServedRoute } from "@/e2e/support/route";
import { SHEET_POPUP, SURAH_SIDEBAR_TRIGGER } from "@/e2e/support/selector";
import { readinessTimeoutMilliseconds } from "@/e2e/support/timeout";
import { waitUntilTakenOver } from "@/e2e/support/window";

const quranIndexUrlPattern = /\/id\/quran$/u;
const quranSurahUrlPattern = /\/id\/quran\/2$/u;
const quranTranslationNoteHrefPattern = /^#.+-translation-note-\d+$/u;
const rawTranslationNotePattern = /\[\d+\]/u;

const QuranMeaningContractSchema = Schema.Struct({
  locale: ActiveAppLocaleCodeSchema,
  text: Schema.String,
});

type QuranMeaningContract = typeof QuranMeaningContractSchema.Type;

const QuranLocaleContractSchema = Schema.Struct({
  bibliographyLabel: Schema.String,
  hasEmbeddedTafsir: Schema.Boolean,
  hasTranslationNotes: Schema.Boolean,
  meanings: Schema.NonEmptyArray(QuranMeaningContractSchema),
  translationNotesLabel: Schema.String,
});

type QuranLocaleContract = typeof QuranLocaleContractSchema.Type;

type QuranLocaleContracts = {
  readonly [Locale in ActiveAppLocaleCode]: QuranLocaleContract & {
    readonly locale: Locale;
  };
};

const quranLocaleContracts = {
  de: {
    bibliographyLabel: "Literaturverzeichnis",
    hasEmbeddedTafsir: false,
    hasTranslationNotes: false,
    locale: "de",
    meanings: [
      { locale: "de", text: "Die Kuh" },
      { locale: "en", text: "The Cow" },
    ],
    translationNotesLabel: "Anmerkungen zur Übersetzung",
  },
  en: {
    bibliographyLabel: "Bibliography",
    hasEmbeddedTafsir: false,
    hasTranslationNotes: true,
    locale: "en",
    meanings: [{ locale: "en", text: "The Cow" }],
    translationNotesLabel: "Translation notes",
  },
  id: {
    bibliographyLabel: "Daftar pustaka",
    hasEmbeddedTafsir: true,
    hasTranslationNotes: true,
    locale: "id",
    meanings: [
      { locale: "id", text: "Sapi" },
      { locale: "en", text: "The Cow" },
    ],
    translationNotesLabel: "Catatan terjemahan",
  },
  ms: {
    bibliographyLabel: "Bibliografi",
    hasEmbeddedTafsir: false,
    // Abdullah Basumayyah's translation, pinned as QuranEnc's 114 API responses, carries no footnote.
    hasTranslationNotes: false,
    locale: "ms",
    meanings: [
      { locale: "ms", text: "Lembu Betina" },
      { locale: "en", text: "The Cow" },
    ],
    translationNotesLabel: "Nota terjemahan",
  },
} satisfies QuranLocaleContracts;
type QuranLocaleCase = (typeof quranLocaleContracts)[ActiveAppLocaleCode];

function quranMeaningLocator(
  page: Page,
  selector: string,
  meanings: readonly [QuranMeaningContract, ...QuranMeaningContract[]]
) {
  const [first, ...rest] = meanings;
  return Arr.reduce(
    rest,
    page.locator(selector).filter({ hasText: first.text }),
    (locator, meaning) =>
      locator.or(page.locator(selector).filter({ hasText: meaning.text }))
  );
}

const verifyQuranInterpretationDialog = Effect.fn(
  "NakafaE2E.verifyQuranInterpretationDialog"
)(function* (page: Page) {
  const response = yield* Effect.promise(() =>
    page.goto(appRoutes.quranSurahId, { waitUntil: "domcontentloaded" })
  );
  yield* Effect.sync(() => expect(response?.ok()).toBe(true));
  yield* waitForCommittedAppRouter(
    page,
    appRoutes.quranSurahId,
    appRoutes.quranSurahId,
    readinessTimeoutMilliseconds
  );

  const trigger = page.locator("[data-quran-interpretation-verse]").first();
  yield* Effect.promise(() =>
    expect(trigger).toBeVisible({ timeout: readinessTimeoutMilliseconds })
  );
  yield* Effect.promise(() =>
    expect(trigger).toBeEnabled({ timeout: readinessTimeoutMilliseconds })
  );
  yield* Effect.promise(() => trigger.click());

  // The tafsir opens in one dialog on every screen (ResponsiveDialog), named by its title.
  const dialog = page.getByRole("dialog", { name: "Tafsir" });
  yield* Effect.promise(() =>
    expect(dialog).toBeVisible({ timeout: readinessTimeoutMilliseconds })
  );
  yield* Effect.promise(() =>
    expect(dialog.locator('[data-slot="dialog-panel"]')).not.toBeEmpty()
  );

  yield* Effect.promise(() => page.keyboard.press("Escape"));
  yield* Effect.promise(() => expect(dialog).toHaveCount(0));

  // The header's folded path holds the index. Back must bring the surah again
  // with that menu closed, or its backdrop would take the next tap.
  // The breadcrumb's name is in the page's language, so it is found by its slot.
  const breadcrumb = page.locator('nav[data-slot="breadcrumb"]');
  yield* Effect.promise(() => breadcrumb.getByRole("button").click());
  const menu = page.getByRole("menu");
  const quranIndexLink = menu.locator(`a[href="${appRoutes.quranId}"]`);
  yield* Effect.promise(() => expect(quranIndexLink).toBeVisible());
  yield* Effect.promise(() => quranIndexLink.click());
  yield* Effect.promise(() => expect(page).toHaveURL(quranIndexUrlPattern));
  // The router unmounts the surah it leaves, so back draws it again.
  yield* Effect.promise(() => expect(trigger).toHaveCount(0));

  yield* Effect.promise(() => page.goBack());
  yield* Effect.promise(() => expect(page).toHaveURL(quranSurahUrlPattern));
  yield* waitForCommittedAppRouter(
    page,
    appRoutes.quranId,
    appRoutes.quranSurahId,
    readinessTimeoutMilliseconds
  );
  yield* Effect.promise(() => expect(trigger).toBeVisible());
  yield* Effect.promise(() => expect(trigger).toBeEnabled());
  yield* Effect.promise(() => expect(trigger).toHaveCSS("opacity", "1"));
  yield* Effect.promise(() => trigger.click());
  yield* Effect.promise(() =>
    expect(dialog).toBeVisible({ timeout: readinessTimeoutMilliseconds })
  );
  yield* Effect.promise(() => page.keyboard.press("Escape"));
  yield* Effect.promise(() => expect(dialog).toHaveCount(0));
});

const verifyQuranLocaleCoverage = Effect.fn(
  "NakafaE2E.verifyQuranLocaleCoverage"
)(function* (page: Page, contract: QuranLocaleCase) {
  const href = `/${contract.locale}/quran/2`;
  // Only the first surah of each locale is prerendered, so the first visit of
  // this page in a locale gets the shell and fetches the page after it loaded.
  // The check reads the cached page, which the first visit leaves behind.
  yield* waitForServedRoute(page, href);
  const response = yield* Effect.promise(() =>
    page.goto(href, { waitUntil: "domcontentloaded" })
  );
  yield* Effect.sync(() => expect(response?.ok()).toBe(true));
  yield* waitForCommittedAppRouter(
    page,
    href,
    href,
    readinessTimeoutMilliseconds
  );

  const headerMeaning = quranMeaningLocator(
    page,
    'header [data-slot="surah-meaning"]',
    contract.meanings
  );
  yield* Effect.promise(() => expect(headerMeaning).toHaveCount(1));
  const renderedMeaning = yield* Effect.promise(async () => ({
    locale: await headerMeaning.getAttribute("lang"),
    text: (await headerMeaning.textContent())?.trim(),
  }));
  yield* Effect.sync(() =>
    expect(contract.meanings).toContainEqual(renderedMeaning)
  );
  const sidebarMeaning = quranMeaningLocator(
    page,
    '[data-slot="sidebar-menu-description"]',
    contract.meanings
  );
  yield* Effect.promise(() => expect(sidebarMeaning).toHaveCount(1));
  const renderedSidebarMeaning = yield* Effect.promise(async () => ({
    locale: await sidebarMeaning.getAttribute("lang"),
    text: (await sidebarMeaning.textContent())?.trim(),
  }));
  yield* Effect.sync(() =>
    expect(renderedSidebarMeaning).toEqual(renderedMeaning)
  );

  const bismillah = page.locator("[data-quran-bismillah]");
  yield* Effect.promise(() => expect(bismillah).toBeVisible());
  yield* Effect.promise(() =>
    expect(bismillah.locator('[lang="ar"]')).toContainText("بِسْمِ")
  );
  yield* Effect.promise(() =>
    expect(
      page.locator('[data-quran-verse="1"] [data-quran-arabic]')
    ).toHaveText("الٓمٓ")
  );
  yield* Effect.promise(() =>
    expect(
      page.locator("[data-quran-interpretation-availability]")
    ).toHaveCount(0)
  );

  const interpretation = page.locator("[data-quran-interpretation-verse]");
  const interpretationLink = page.locator("[data-quran-interpretation-link]");
  if (contract.hasEmbeddedTafsir) {
    yield* Effect.promise(() => expect(interpretation.first()).toBeVisible());
    yield* Effect.promise(() => expect(interpretation.first()).toBeEnabled());
    yield* Effect.promise(() => expect(interpretationLink).toHaveCount(0));
  } else {
    yield* Effect.promise(() => expect(interpretation).toHaveCount(0));
    yield* Effect.promise(() =>
      expect(interpretationLink.first()).toBeVisible()
    );
    yield* Effect.promise(() =>
      expect(interpretationLink.first()).toHaveAttribute("target", "_blank")
    );
    yield* Effect.promise(() =>
      expect(interpretationLink.first()).toHaveAttribute("rel", "noreferrer")
    );
    const interpretationHref = yield* Effect.promise(() =>
      interpretationLink.first().getAttribute("href")
    );
    yield* Effect.sync(() =>
      expect(
        interpretationHref === null
          ? false
          : new URL(interpretationHref).protocol === "https:"
      ).toBe(true)
    );
  }
  const interpretationActions = page.locator(
    "[data-quran-interpretation-verse], [data-quran-interpretation-link]"
  );
  // A tafsir button's tooltip names it from the page (`aria-labelledby`), and a link names itself.
  const interpretationNames = yield* Effect.promise(() =>
    interpretationActions.evaluateAll((elements) =>
      elements.map((element) => {
        const label = element.getAttribute("aria-labelledby");
        return label
          ? (document.querySelector(`#${CSS.escape(label)}`)?.textContent ??
              null)
          : element.getAttribute("aria-label");
      })
    )
  );
  yield* Effect.sync(() => {
    expect(
      Arr.every(interpretationNames, (name) => name?.includes(": ") === true)
    ).toBe(true);
    HashSet.fromIterable(interpretationNames)
      .pipe(HashSet.size, expect)
      .toBe(interpretationNames.length);
  });

  const translationNotes = page.locator(
    `aside[aria-label^="${contract.translationNotesLabel}: "]`
  );
  if (contract.hasTranslationNotes) {
    yield* Effect.promise(() =>
      expect(
        page.getByText(contract.translationNotesLabel, { exact: true })
      ).toHaveCount(0)
    );
    yield* Effect.promise(() => expect(translationNotes.first()).toBeVisible());
    yield* Effect.promise(() =>
      expect(
        translationNotes
          .first()
          .locator("[data-quran-translation-note]")
          .first()
      ).toBeVisible()
    );
    const reference = page.locator('a[role="doc-noteref"]').first();
    yield* Effect.promise(() => expect(reference).toBeVisible());
    yield* Effect.promise(() =>
      expect(reference).toHaveAttribute("href", quranTranslationNoteHrefPattern)
    );
    yield* Effect.promise(() =>
      expect(
        translationNotes.first().locator('a[role="doc-backlink"]').first()
      ).toBeVisible()
    );
    const landmarkNames = yield* Effect.promise(() =>
      translationNotes.evaluateAll((elements) =>
        elements.map((element) => element.getAttribute("aria-label"))
      )
    );
    yield* Effect.sync(() =>
      HashSet.fromIterable(landmarkNames)
        .pipe(HashSet.size, expect)
        .toBe(landmarkNames.length)
    );
    const visibleTranslations = yield* Effect.promise(() =>
      page
        .locator("[data-quran-translation]")
        .evaluateAll((elements) =>
          elements.map((element) => element.textContent)
        )
    );
    yield* Effect.sync(() =>
      expect(
        Arr.every(
          visibleTranslations,
          (text) => !rawTranslationNotePattern.test(text ?? "")
        )
      ).toBe(true)
    );
  } else {
    yield* Effect.promise(() => expect(translationNotes).toHaveCount(0));
    yield* Effect.promise(() =>
      expect(page.locator('a[role="doc-noteref"]')).toHaveCount(0)
    );
  }

  const bibliographyHref = `/${contract.locale}/quran/1`;
  const bibliographyResponse = yield* Effect.promise(() =>
    page.goto(bibliographyHref, { waitUntil: "domcontentloaded" })
  );
  yield* Effect.sync(() => expect(bibliographyResponse?.ok()).toBe(true));
  yield* waitForCommittedAppRouter(
    page,
    href,
    bibliographyHref,
    readinessTimeoutMilliseconds
  );

  yield* Effect.promise(() => expect(page.locator("footer")).toHaveCount(0));
  const outline = page.locator(SURAH_SIDEBAR_TRIGGER).filter({ visible: true });
  // The router can start before React takes the surah over, and a press before
  // then opens nothing.
  yield* Effect.promise(() => waitUntilTakenOver(outline));
  yield* Effect.promise(() => outline.click());
  const bibliography = page.getByRole("button", {
    exact: true,
    name: contract.bibliographyLabel,
  });
  yield* Effect.promise(() => expect(bibliography).toBeVisible());
  // A menu list holds only its items: the bibliography's sheet stands inside its
  // own item, beside its button, never as a bare child of the list.
  yield* Effect.promise(() =>
    expect(page.locator('[data-sidebar="menu"] > :not(li)')).toHaveCount(0)
  );
  yield* Effect.promise(() => waitUntilTakenOver(bibliography));
  yield* Effect.promise(() => bibliography.click());
  const bibliographySheet = page.locator(SHEET_POPUP);
  yield* Effect.promise(() =>
    expect(bibliographySheet).toBeVisible({
      timeout: readinessTimeoutMilliseconds,
    })
  );
  const sourceLinks = bibliographySheet.locator('a[target="_blank"]');
  yield* Effect.promise(() => expect(sourceLinks).toHaveCount(3));
  yield* Effect.promise(() =>
    expect(sourceLinks.first()).toHaveAttribute("rel", "noopener noreferrer")
  );
  const sourceHrefs = yield* Effect.promise(() =>
    sourceLinks.evaluateAll((links) =>
      links.map((link) => link.getAttribute("href"))
    )
  );
  yield* Effect.sync(() =>
    expect(
      Arr.every(sourceHrefs, (sourceHref) =>
        sourceHref === null ? false : new URL(sourceHref).protocol === "https:"
      )
    ).toBe(true)
  );
  yield* Effect.promise(() => page.keyboard.press("Escape"));
});

test.describe("Quran source and tafsir coverage", () => {
  test.use({ viewport: { height: 844, width: 390 } });

  test("keeps the tafsir dialog's content and dismissal behavior", async ({
    page,
  }) => {
    await Effect.runPromise(
      withObservedPageErrors(page, verifyQuranInterpretationDialog(page))
    );
  });

  for (const contract of Rec.values(quranLocaleContracts)) {
    test(`keeps ${contract.locale} translation notes and tafsir coverage truthful`, async ({
      page,
    }) => {
      await Effect.runPromise(
        withObservedPageErrors(page, verifyQuranLocaleCoverage(page, contract))
      );
    });
  }
});
