import { LocalizedPath } from "@repo/internationalization/src/alternates";
import type { Locale } from "@repo/internationalization/src/locale";
import { readServerTranslator } from "@repo/internationalization/src/translator";
import { SITE_ORIGIN } from "@repo/seo/origin";
import { Array as Arr, Effect, Option } from "effect";
import { readLocaleCountry } from "@/components/tryout/catalog/options";
import {
  readTryoutCountryPage,
  readTryoutHubPage,
} from "@/components/tryout/catalog/source.server";
import { withExamArtwork } from "@/components/tryout/route/catalog.server";
import { readTryoutRouteLabels } from "@/components/tryout/route/metadata.server";
import { createBreadcrumbItems } from "@/lib/seo/breadcrumbs";
import { getOgUrl } from "@/lib/seo/social";
import { serverHandler } from "@/lib/server/fn";

/**
 * The locale's default try-out country entry path, for the sidebar and shell shortcuts that open
 * one country directly when the learner has no saved country preference.
 */
export const readTryoutEntryPath = Effect.fn("www.tryout.route.readEntryPath")(
  function* (locale: Locale) {
    const page = yield* readTryoutHubPage(locale);
    return Option.getOrNull(
      Option.map(
        readLocaleCountry(locale, page.countries),
        (country) => country.publicPath
      )
    );
  }
);

/** Reads one country of the try-out hub with its exams and reviewed artwork. */
const readHubCountry = Effect.fn("www.tryout.route.readHubCountry")(function* (
  locale: Locale,
  countryPublicPath: string
) {
  const countryPage = yield* readTryoutCountryPage(locale, countryPublicPath);
  if (Option.isNone(countryPage)) {
    return Option.none();
  }
  const { country, exams: rawExams } = countryPage.value;
  const exams = yield* Effect.forEach(rawExams, (exam) =>
    withExamArtwork(locale, country.countryKey, exam)
  );
  return Option.some({ country, exams });
});

/** Builds one CollectionPage entry for the try-out catalog hub. */
function makeHubItem(
  locale: Locale,
  name: string,
  publicPath: string,
  description?: string
) {
  return {
    ...(description === undefined ? {} : { description }),
    name,
    url: new URL(`/${locale}/${publicPath}`, SITE_ORIGIN).href,
  };
}

/**
 * Reads the public try-out catalog hub (`/{locale}/try-out`): every published country with its
 * exam families, plus the head metadata and CollectionPage entries.
 */
export const readTryoutHubRoute = Effect.fn("www.tryout.route.readHub")(
  function* (locale: Locale) {
    const [hub, labels, tCommon, tTryouts] = yield* Effect.all(
      [
        readTryoutHubPage(locale),
        readTryoutRouteLabels(locale),
        Effect.promise(() =>
          readServerTranslator({ locale, namespace: "Common" })
        ),
        Effect.promise(() =>
          readServerTranslator({ locale, namespace: "Tryouts" })
        ),
      ],
      { concurrency: "unbounded" }
    );
    const countries = Arr.getSomes(
      yield* Effect.forEach(
        hub.countries,
        (country) => readHubCountry(locale, country.publicPath),
        { concurrency: "unbounded" }
      )
    );
    const title = tCommon("try-out");
    const description = tTryouts("metadata-description");
    const canonicalPath = LocalizedPath.make(`/${locale}/try-out`);
    const rawItems = Arr.flatMap(countries, ({ country, exams }) => [
      makeHubItem(
        locale,
        country.title,
        country.publicPath,
        country.description
      ),
      ...Arr.map(exams, (exam) =>
        makeHubItem(locale, exam.title, exam.entryPath, exam.description)
      ),
    ]);
    const items = Arr.dedupeWith(
      rawItems,
      (left, right) => left.url === right.url
    );
    return {
      countries,
      head: {
        breadcrumbs: createBreadcrumbItems(locale, [
          { name: labels.home, path: "" },
          { name: title, path: "/try-out" },
        ]),
        canonicalPath,
        description,
        image: getOgUrl(locale, "/try-out"),
        items,
        title,
      },
      kind: "found" as const,
      labels,
      title,
    };
  }
);

/** The hub page of one locale, read on the server for a loader. */
export const readTryoutHubHandler = serverHandler(
  ({ locale }: { readonly locale: Locale }) => readTryoutHubRoute(locale)
);
