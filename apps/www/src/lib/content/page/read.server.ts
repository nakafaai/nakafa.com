import { PublicPathSchema } from "@nakafa/aksara-contracts/ids";
import { AppLocaleSchema } from "@nakafa/aksara-contracts/locale";
import type { LocalizedPath } from "@repo/internationalization/src/alternates";
import { Effect, Option, Schema } from "effect";
import {
  readPublishedPageCatalog,
  verifyPublishedPageCatalog,
} from "@/lib/content/page/catalog";
import { renderCurrentPublishedPage } from "@/lib/content/page/published";
import type { LegalPageInput } from "@/lib/content/page/read.functions";
import {
  readRuntimeCurriculumCatalog,
  readRuntimeCurriculumOptions,
} from "@/lib/curriculum/model";
import { createResolvedRouteAlternates } from "@/lib/seo/alternates";
import { serverHandler } from "@/lib/server/fn";

/** The answer for a path that no signed page answers, which the route turns into a 404. */
const MISSING_LEGAL_PAGE = { _tag: "Missing" } as const;

/**
 * The head facts and rendered body of one reviewed site page: legal pages stay
 * in the calm monospace column, while marketing pages add their locale's
 * curriculum catalog and validated FAQ metadata for full editorial rendering.
 */
const readLegalPage = Effect.fn("www.pages.readLegal")(function* ({
  locale,
  publicPath,
}: LegalPageInput) {
  const path = Schema.decodeOption(PublicPathSchema)(publicPath);
  if (Option.isNone(path)) {
    return MISSING_LEGAL_PAGE;
  }
  const page = yield* renderCurrentPublishedPage({
    appLocale: AppLocaleSchema.make(locale),
    publicPath: path.value,
  });
  if (Option.isNone(page)) {
    return MISSING_LEGAL_PAGE;
  }
  const catalog = yield* readPublishedPageCatalog();
  const counterparts = yield* verifyPublishedPageCatalog(catalog, page.value);
  const { projection } = page.value;
  const canonicalPath: LocalizedPath = `/${locale}/${projection.publicPath}`;
  const alternates = createResolvedRouteAlternates(projection, counterparts);

  if (
    projection.metadata.presentation === "marketing" &&
    projection.metadata.action !== undefined &&
    projection.metadata.audience !== undefined &&
    projection.metadata.faqTitle !== undefined &&
    projection.metadata.faqs !== undefined
  ) {
    const curriculaCatalog = yield* readRuntimeCurriculumCatalog(locale);
    const curricula = readRuntimeCurriculumOptions(curriculaCatalog);
    return {
      _tag: "Marketing" as const,
      action: projection.metadata.action,
      alternates,
      audience: projection.metadata.audience,
      body: page.value.body,
      canonicalPath,
      curricula,
      faqs: projection.metadata.faqs,
      faqTitle: projection.metadata.faqTitle,
      metadata: projection.metadata,
    };
  }

  return {
    _tag: "Legal" as const,
    alternates,
    body: page.value.body,
    canonicalPath,
    metadata: projection.metadata,
  };
});

/** Reads the head facts of one signed site page on the server. */
export const readLegalPageHandler = serverHandler(readLegalPage);
