import { loadLocaleMessages } from "@repo/internationalization/src/messages";
import { Effect } from "effect";
import { createTranslator } from "use-intl/core";
import type { QuranCatalogInput } from "@/lib/content/quran/catalog.functions";
import { toQuranIndexSurahs } from "@/lib/content/quran/navigation";
import { readPublishedQuranCatalog } from "@/lib/content/quran/publication";
import { getAppSocialArtwork } from "@/lib/og/app";
import { getLocaleOrThrow } from "@/lib/routing/locale/address";
import { createBreadcrumbItems } from "@/lib/seo/breadcrumbs";
import { serverHandler } from "@/lib/server/fn";

/**
 * Reads the surah list of the Quran index from the active release, with the
 * localized copy and social metadata of its page and head.
 */
export const readQuranIndexPage = Effect.fn("www.quran.index.read")(function* (
  data: typeof QuranCatalogInput.Type
) {
  const locale = getLocaleOrThrow(data.locale);
  const [{ surahs }, messages] = yield* Effect.all(
    [
      readPublishedQuranCatalog(),
      Effect.promise(() => loadLocaleMessages(locale)),
    ],
    { concurrency: "unbounded" }
  );
  const t = createTranslator({ locale, messages, namespace: "Holy" });
  const tCommon = createTranslator({ locale, messages, namespace: "Common" });
  const title = t("quran");

  return {
    breadcrumbs: createBreadcrumbItems(locale, [
      { name: tCommon("home"), path: "" },
      { name: title, path: "/quran" },
    ]),
    description: t("quran-description"),
    image: getAppSocialArtwork({ key: "quran", locale, publicPath: "quran" }),
    locale,
    surahs: toQuranIndexSurahs(surahs, locale),
    title,
  };
});

/** Runs the Quran index read at the server-function boundary. */
export const readQuranIndexHandler = serverHandler(readQuranIndexPage);
