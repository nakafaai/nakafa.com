import { readNamespaceSegment } from "@repo/contents/route/surface";
import { LocalizedPath } from "@repo/internationalization/src/alternates";
import { loadLocaleMessages } from "@repo/internationalization/src/messages";
import { toCanonicalPath } from "@repo/internationalization/src/rewrite";
import { Array as Arr, Effect, Option, Schema } from "effect";
import { createTranslator } from "use-intl/core";
import { readPublishedMaterialPlacements } from "@/lib/content/material/context";
import type { MaterialLessonInput } from "@/lib/content/material/lesson.functions";
import { buildMaterialLinks } from "@/lib/content/material/links";
import { toMaterialMetadataCopy } from "@/lib/content/material/metadata";
import {
  toMaterialHref,
  toMaterialNavigationPage,
} from "@/lib/content/material/navigation";
import { orderPlacements } from "@/lib/content/material/placement";
import { getMaterialPublication } from "@/lib/content/material/publication";
import { outcome } from "@/lib/content/outcome";
import { readPublishedProgramCatalog } from "@/lib/content/program/catalog";
import { getAksaraUrl } from "@/lib/content/repository";
import { getLlmsMarkdownPath } from "@/lib/llms/format";
import { getLocaleOrThrow } from "@/lib/routing/locale/address";
import { createResolvedRouteAlternates } from "@/lib/seo/alternates";
import { toHeadAlternates } from "@/lib/seo/head";
import { serverHandler } from "@/lib/server/fn";

/**
 * Reads one signed lesson from the active release. A route without a lesson
 * segment is a 404 on the lesson catch-all (topic pillar hubs serve the topic
 * index route), as is a lesson the active publication does not hold.
 */
export const readMaterialPage = Effect.fn("www.materials.material.read")(
  function* (data: typeof MaterialLessonInput.Type) {
    const locale = getLocaleOrThrow(data.locale);
    const namespace = readNamespaceSegment("subject", locale);
    if (!namespace || data.lesson.length === 0) {
      return outcome("NotFound", {});
    }
    const publicPath = Arr.join(
      [namespace, data.subject, data.topic, ...data.lesson],
      "/"
    );
    const publication = yield* getMaterialPublication(locale, publicPath);
    if (Option.isNone(publication) || !publication.value.model.projection) {
      return outcome("NotFound", {});
    }
    const { model, published } = publication.value;
    const route = publication.value.model.projection;
    const canonicalPath = Schema.decodeUnknownOption(LocalizedPath)(
      toCanonicalPath(`/${locale}/${route.publicPath}`)
    );
    if (Option.isNone(canonicalPath)) {
      return outcome("NotFound", {});
    }
    const [messages, placements, catalog] = yield* Effect.all(
      [
        Effect.promise(() => loadLocaleMessages(locale)),
        readPublishedMaterialPlacements(locale, route),
        readPublishedProgramCatalog(locale),
      ],
      { concurrency: "unbounded" }
    );
    const tCommon = createTranslator({
      locale,
      messages,
      namespace: "Common",
    });
    const orderedPlacements = orderPlacements(
      placements,
      Arr.map(catalog.entries, ({ program }) => program.key)
    );
    return outcome("Found", {
      page: {
        alternates: toHeadAlternates(
          createResolvedRouteAlternates(route, model.alternates)
        ),
        canonicalPath: canonicalPath.value,
        content: published.sourceRevision ? undefined : published.rawMdx,
        contentId: route.graph.assetId,
        copySourceUrl: published.sourceRevision
          ? getLlmsMarkdownPath({ locale, publicPath })
          : null,
        headMetadata: toMaterialMetadataCopy({ metadata: route.metadata }),
        body: published.body,
        headings: published.headings,
        labels: {
          home: tCommon("home"),
          onThisPage: tCommon("on-this-page"),
        },
        links: buildMaterialLinks({
          placements: orderedPlacements,
          route,
          siblings: model.siblings,
        }),
        locale,
        metadata: published.metadata,
        placements: orderedPlacements,
        navigation: toMaterialNavigationPage({
          kind: "published",
          route,
          siblings: model.siblings,
        }),
        route: {
          appLocale: route.appLocale,
          authors: route.metadata.authors,
          contentKey: route.contentKey,
          href: toMaterialHref(route),
          publicPath: route.publicPath,
          topicTitle: route.topicTitle,
        },
        sourceUrl: published.sourceRevision
          ? getAksaraUrl({
              path: published.sourcePath,
              revision: published.sourceRevision,
            })
          : null,
      },
    });
  }
);

/** Runs the signed lesson read at the server-function boundary. */
export const readMaterialHandler = serverHandler(readMaterialPage);
