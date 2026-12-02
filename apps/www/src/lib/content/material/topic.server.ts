import { readNamespaceSegment } from "@repo/contents/route/surface";
import { LocalizedPath } from "@repo/internationalization/src/alternates";
import { loadLocaleMessages } from "@repo/internationalization/src/messages";
import { toCanonicalPath } from "@repo/internationalization/src/rewrite";
import { Array as Arr, Effect, Option, Schema } from "effect";
import { createTranslator } from "use-intl/core";
import { readPublishedMaterialPlacements } from "@/lib/content/material/context";
import {
  orderMaterialLessons,
  toMaterialPlacementLinks,
} from "@/lib/content/material/links";
import { readPublishedMaterialRoute } from "@/lib/content/material/route";
import { readPublishedMaterialTopicLead } from "@/lib/content/material/sitemap";
import {
  buildTopicBreadcrumbs,
  buildTopicSeoCopy,
  dedupeTopicPlacements,
  readMaterialSubjectName,
  readTopicAlternates,
} from "@/lib/content/material/topic";
import type { MaterialTopicInput } from "@/lib/content/material/topic.functions";
import { outcome } from "@/lib/content/outcome";
import { readPublishedProgramCatalog } from "@/lib/content/program/catalog";
import { getLocaleOrThrow } from "@/lib/routing/locale/address";
import { serverHandler } from "@/lib/server/fn";

/**
 * Reads one signed material topic pillar hub from the active release. Validates
 * `(locale, subject, topic)` strictly against published lessons and returns
 * NotFound when no published lessons belong to that topic.
 */
export const readMaterialTopicPage = Effect.fn("www.materials.topic.read")(
  function* (data: typeof MaterialTopicInput.Type) {
    const locale = getLocaleOrThrow(data.locale);
    const namespace = readNamespaceSegment("subject", locale);
    if (!namespace) {
      return outcome("NotFound", {});
    }
    const topicPath = Arr.join([namespace, data.subject, data.topic], "/");
    const leadLessonPath = yield* readPublishedMaterialTopicLead(
      locale,
      topicPath
    );
    if (Option.isNone(leadLessonPath)) {
      return outcome("NotFound", {});
    }
    const model = yield* readPublishedMaterialRoute(
      locale,
      leadLessonPath.value
    );
    if (!model.projection) {
      return outcome("NotFound", {});
    }
    const route = model.projection;
    const canonicalPath = Schema.decodeUnknownOption(LocalizedPath)(
      toCanonicalPath(`/${locale}/${topicPath}`)
    );
    if (Option.isNone(canonicalPath)) {
      return outcome("NotFound", {});
    }
    const [messages, catalog, placementsByLesson] = yield* Effect.all(
      [
        Effect.promise(() => loadLocaleMessages(locale)),
        readPublishedProgramCatalog(locale),
        Effect.forEach(
          model.siblings,
          (lesson) => readPublishedMaterialPlacements(locale, lesson),
          { concurrency: 4 }
        ),
      ],
      { concurrency: "unbounded" }
    );
    const tCommon = createTranslator({
      locale,
      messages,
      namespace: "Common",
    });
    const tSubject = createTranslator({
      locale,
      messages,
      namespace: "Subject",
    });
    const lessons = orderMaterialLessons(model.siblings);
    const placements = dedupeTopicPlacements(
      Arr.flatten(placementsByLesson),
      Arr.map(catalog.entries, ({ program }) => program.key)
    );
    const subjectTitle = readMaterialSubjectName(
      route.materialKey,
      data.subject,
      (domain) => tSubject(domain)
    );
    const seo = buildTopicSeoCopy({
      lessons,
      locale,
      placements,
      subjectTitle,
      topicTitle: route.topicTitle,
      translate: {
        description: (values) => tSubject("topic-description", values),
        lessonCount: (count) => tSubject("topic-lesson-count", { count }),
      },
    });
    const homeLabel = tCommon("home");
    const subjectLabel = tCommon("subject");
    const breadcrumbs = buildTopicBreadcrumbs({
      homeLabel,
      locale,
      placements,
      subjectLabel,
      topicPath,
      topicTitle: route.topicTitle,
    });

    return outcome("Found", {
      page: {
        alternates: readTopicAlternates(route, model.alternates),
        breadcrumbs: breadcrumbs.entries,
        canonicalPath: canonicalPath.value,
        description: seo.description,
        labels: {
          home: homeLabel,
          subject: subjectLabel,
        },
        lessons,
        locale,
        placements: toMaterialPlacementLinks(placements),
        titleParts: seo.titleParts,
        topicPath,
        topicTitle: route.topicTitle,
        trail: breadcrumbs.trail,
      },
    });
  }
);

/** Runs the signed topic pillar hub read at the server-function boundary. */
export const readMaterialTopicHandler = serverHandler(readMaterialTopicPage);
