import { LocalizedPath } from "@repo/internationalization/src/alternates";
import type { Locale } from "@repo/internationalization/src/locale";
import { readServerTranslator } from "@repo/internationalization/src/translator";
import { SITE_ORIGIN } from "@repo/seo/origin";
import { Array as Arr, Effect, Option } from "effect";
import { readLocaleCountry } from "@/components/tryout/catalog/options";
import { readTryoutHubPage } from "@/components/tryout/catalog/source.server";
import { readTryoutRouteLabels } from "@/components/tryout/route/metadata.server";
import { createBreadcrumbItems } from "@/lib/seo/breadcrumbs";
import { serverHandler } from "@/lib/server/fn";
import {
  getTryoutCountryCardArtwork,
  getTryoutHubSocialImage,
} from "@/lib/tryout/artwork";

/**
 * The locale's default try-out country entry path, for the sidebar and shell shortcuts that open
 * one country directly when the learner has no saved country preference.
 */
export const readTryoutEntryPath = Effect.fn("www.tryout.route.readEntryPath")(
  function* (locale: Locale) {
    const page = yield* readTryoutHubPage(locale);
    return readLocaleCountry(locale, page.countries).pipe(
      Option.map((country) => country.publicPath),
      Option.getOrNull
    );
  }
);

/** One country card of the hub, with the country's own design when it has one. */
function withCountryArtwork<Country extends { readonly countryKey: string }>(
  locale: Locale,
  country: Country
) {
  const imageSrc = getTryoutCountryCardArtwork(locale, country.countryKey);
  return imageSrc ? { ...country, imageSrc } : country;
}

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
 * Reads the public try-out catalog hub (`/{locale}/try-out`): one card for each
 * published country in catalog order, each opening that country's page, plus
 * the head metadata and a CollectionPage that lists the countries. The hub
 * reads no country's exams: each country page shows its own.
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
    const countries = Arr.map(hub.countries, (country) =>
      withCountryArtwork(locale, country)
    );
    const title = tCommon("try-out");
    const description = tTryouts("metadata-description");
    const canonicalPath = LocalizedPath.make(`/${locale}/try-out`);
    const items = Arr.map(countries, (country) =>
      makeHubItem(
        locale,
        country.title,
        country.publicPath,
        country.description
      )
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
        image: getTryoutHubSocialImage(locale),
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
