import { loadLocaleMessages } from "@repo/internationalization/src/messages";
import { Array as Arr, Effect } from "effect";
import { createTranslator } from "use-intl/core";
import {
  getCurriculumIndexSocialImage,
  resolveCurriculumArtwork,
} from "@/lib/curriculum/artwork";
import type { CurriculumCatalogInput } from "@/lib/curriculum/catalog.functions";
import { getCurriculumLooks } from "@/lib/curriculum/look";
import { readRuntimeCurriculumCatalog } from "@/lib/curriculum/model";
import { getCurriculumIndexHref } from "@/lib/curriculum/routes";
import { getLocaleOrThrow } from "@/lib/routing/locale/address";
import { createBreadcrumbItems } from "@/lib/seo/breadcrumbs";
import { serverHandler } from "@/lib/server/fn";

/**
 * Reads the curriculum chooser of one locale from the active release: its
 * cards with their visuals and the words of its page and head.
 */
export const readCurriculumIndexPage = Effect.fn("www.curricula.index.read")(
  function* (data: typeof CurriculumCatalogInput.Type) {
    const locale = getLocaleOrThrow(data.locale);
    const [catalog, messages] = yield* Effect.all(
      [
        readRuntimeCurriculumCatalog(locale),
        Effect.promise(() => loadLocaleMessages(locale)),
      ],
      { concurrency: "unbounded" }
    );
    const tCommon = createTranslator({ locale, messages, namespace: "Common" });
    const tLearningPrograms = createTranslator({
      locale,
      messages,
      namespace: "LearningPrograms",
    });
    const title = tLearningPrograms("curriculum-index-title");
    const indexHref = getCurriculumIndexHref(locale);
    const routes = Arr.map(catalog.entries, ({ route }) => route);
    const visuals = getCurriculumLooks(routes, (route) =>
      resolveCurriculumArtwork(locale, route)
    );

    return {
      actionLabel: tLearningPrograms("curriculum-index-action"),
      breadcrumbs: createBreadcrumbItems(locale, [
        { name: tCommon("home"), path: "" },
        { name: title, path: indexHref },
      ]),
      cards: Arr.zipWith(routes, visuals, (route, visual) => ({
        route,
        visual,
      })),
      description: tLearningPrograms("curriculum-index-metadata-description"),
      image: getCurriculumIndexSocialImage(locale, indexHref),
      labels: { home: tCommon("home") },
      locale,
      metadataTitle: tLearningPrograms("curriculum-index-metadata-title"),
      title,
    };
  }
);

/** Runs the curriculum chooser read at the server-function boundary. */
export const readCurriculumIndexHandler = serverHandler(
  readCurriculumIndexPage
);
