import { readNamespaceSegment } from "@repo/contents/route/surface";
import { LocalizedPath } from "@repo/internationalization/src/alternates";
import { loadLocaleMessages } from "@repo/internationalization/src/messages";
import { toCanonicalPath } from "@repo/internationalization/src/rewrite";
import {
  makeArticleJsonLd,
  makeLearningResourceNode,
} from "@repo/seo/jsonld/article";
import { createFileRoute, notFound } from "@tanstack/react-router";
import { createServerFn } from "@tanstack/react-start";
import { Array as Arr, Effect, Match, Option, Schema } from "effect";
import { createTranslator } from "use-intl/core";
import { SheetEntry } from "@/components/ai/sheet/entry";
import { AiMenuItem } from "@/components/ai/sheet/menu";
import { DeferredComments } from "@/components/comments/deferred";
import { ContentByline } from "@/components/content/byline";
import { ContentHeader } from "@/components/content/header";
import { ContentLead, ContentTitle } from "@/components/content/title";
import { OpenContent } from "@/components/shared/content/actions";
import { MaterialNext } from "@/components/shared/material/next";
import {
  MaterialBreadcrumb,
  MaterialHeading,
  MaterialPagination,
  MaterialPlacementProvider,
} from "@/components/shared/material/placement";
import { SidebarTree } from "@/components/shared/outline/tree";
import { PageBody } from "@/components/shared/page/body";
import { PageFooter } from "@/components/shared/page/footer";
import { Page } from "@/components/shared/page/frame";
import {
  PageOutline,
  PageOutlineFooter,
  PageOutlineProvider,
} from "@/components/shared/page/outline";
import { ComingSoon } from "@/components/shared/upcoming";
import { CommentsButton } from "@/components/sidebar/actions/comments";
import { GithubButton } from "@/components/sidebar/actions/github";
import { ReportButton } from "@/components/sidebar/actions/report";
import { ShareButton } from "@/components/sidebar/actions/share";
import { LessonFinish } from "@/components/tracking/finish";
import { ContentViewTracker } from "@/components/tracking/tracker";
import { PUBLIC_CONTENT_HEADERS } from "@/lib/content/delivery";
import { readPublishedMaterialPlacements } from "@/lib/content/material/context";
import { toMaterialMetadataCopy } from "@/lib/content/material/metadata";
import {
  toMaterialHref,
  toMaterialNavigationPage,
} from "@/lib/content/material/navigation";
import {
  orderPlacements,
  readLeadSubject,
  readPlacementAlignments,
  readPlacementTrails,
} from "@/lib/content/material/placement";
import { getMaterialPublication } from "@/lib/content/material/publication";
import { outcome } from "@/lib/content/outcome";
import { readPublishedProgramCatalog } from "@/lib/content/program/catalog";
import { getAksaraUrl } from "@/lib/content/repository";
import { getLlmsMarkdownPath } from "@/lib/llms/format";
import { getLocaleOrThrow } from "@/lib/routing/locale/address";
import { createResolvedRouteAlternates } from "@/lib/seo/alternates";
import { createSeoHead, toHeadAlternates, toRouterHead } from "@/lib/seo/head";
import { getOgUrl } from "@/lib/seo/social";
import { serverHandler } from "@/lib/server/fn";
import { readStaticData } from "@/lib/static/data";

const MaterialInput = Schema.Struct({
  lesson: Schema.Array(Schema.String),
  locale: Schema.String,
  subject: Schema.String,
  topic: Schema.String,
});

/** The curriculum context that a learner chose, which the lesson's links carry. */
const MaterialSearch = Schema.Struct({
  ctx: Schema.optional(Schema.String),
});

/**
 * Reads one signed lesson on the server. A topic row groups curriculum cards
 * and has no page of its own, so a route without a lesson is a 404, as is a
 * lesson that the publication does not hold.
 */
const readMaterial = createServerFn({ method: "GET" })
  .validator(Schema.toStandardSchemaV1(MaterialInput))
  .handler(
    serverHandler(
      Effect.fn("www.materials.material.read")(function* (
        data: typeof MaterialInput.Type
      ) {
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
        const messages = yield* Effect.promise(() =>
          loadLocaleMessages(locale)
        );
        const tCommon = createTranslator({
          locale,
          messages,
          namespace: "Common",
        });
        const [placements, catalog] = yield* Effect.all([
          readPublishedMaterialPlacements(locale, route),
          readPublishedProgramCatalog(locale),
        ]);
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
            locale,
            metadata: published.metadata,
            placements: orderPlacements(
              placements,
              Arr.map(catalog.entries, ({ program }) => program.key)
            ),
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
      })
    )
  );

/** One signed material lesson, reached by its subject, topic and lesson path. */
export const Route = createFileRoute(
  "/$locale/_main/materials/$subject/$topic/$"
)({
  validateSearch: Schema.toStandardSchemaV1(MaterialSearch),
  // The build writes every curriculum place of the lesson into its page, so the
  // address's `ctx` hint picks one in the browser with nothing to read.
  loader: async ({ params }) => {
    const lesson = Arr.filter(
      (params._splat ?? "").split("/"),
      (segment) => segment !== ""
    );
    const read = await readStaticData(readMaterial, {
      lesson,
      locale: params.locale,
      subject: params.subject,
      topic: params.topic,
    });
    return Match.value(read).pipe(
      Match.tagsExhaustive({
        Found: ({ page: found }) => found,
        NotFound: () => {
          throw notFound();
        },
      })
    );
  },
  head: ({ loaderData }) => {
    if (loaderData === undefined) {
      return {};
    }
    const {
      alternates,
      canonicalPath,
      headMetadata,
      locale,
      placements,
      route,
    } = loaderData;
    const metadata = loaderData.metadata;
    const article = {
      authors: metadata.authors,
      dates: metadata,
      description: headMetadata.description,
      headline: headMetadata.title,
      image: getOgUrl(locale, route.publicPath),
      locale,
      path: route.href,
      trails: readPlacementTrails(locale, loaderData.labels.home, placements),
    };
    return toRouterHead(
      createSeoHead({
        alternates,
        canonicalPath,
        description: headMetadata.description,
        image: getOgUrl(locale, route.publicPath),
        indexable: true,
        jsonLd: [
          makeArticleJsonLd(article),
          makeLearningResourceNode(
            article,
            readPlacementAlignments(locale, placements),
            [route.topicTitle]
          ),
        ],
        kind: "lesson",
        locale,
        // A learner searches for a lesson by its subject and grade, such as "elips matematika kelas 12", so the lead
        // place's subject and level follow the lesson's name, and they also tell apart the lessons that share a
        // short name, such as Numbers. The topic follows where the title budget leaves room, and stands in for the
        // subject on a lesson that no curriculum places.
        parts: [
          headMetadata.title,
          Option.getOrUndefined(readLeadSubject(placements)),
          route.topicTitle,
        ],
        type: "article",
      })
    );
  },
  headers: ({ loaderData }) =>
    loaderData === undefined ? undefined : PUBLIC_CONTENT_HEADERS,
  component: MaterialPage,
});

function MaterialPage() {
  const page = Route.useLoaderData();
  const ctx = Route.useSearch({ select: (search) => search.ctx });
  const { metadata, headings, labels, route } = page;
  return (
    <MaterialPlacementProvider
      hint={ctx}
      key={`${route.publicPath}?${ctx ?? ""}`}
      page={page.navigation}
      placements={page.placements}
    >
      <ContentViewTracker
        contentId={page.contentId}
        enabled
        locale={page.locale}
        publicPath={route.publicPath}
        section="material"
      />
      <PageOutlineProvider>
        {/* A lesson reads in the column: its header, title, body and footer share one 3xl frame. */}
        <Page width="column">
          <ContentHeader breadcrumb={<MaterialBreadcrumb />}>
            <OpenContent
              content={page.content}
              copySourceUrl={page.copySourceUrl}
              slug={route.href}
              sourceUrl={page.sourceUrl}
            >
              <AiMenuItem contextTitle={metadata.title} />
            </OpenContent>
          </ContentHeader>
          <ContentTitle title={metadata.title}>
            {metadata.description === undefined ? null : (
              <ContentLead>{metadata.description}</ContentLead>
            )}
            <ContentByline
              authors={metadata.authors}
              {...(metadata.dateModified === undefined
                ? {}
                : { dateModified: metadata.dateModified })}
              datePublished={metadata.datePublished}
            />
          </ContentTitle>
          <PageBody>
            {headings.length === 0 ? <ComingSoon /> : page.body}
          </PageBody>
          <LessonFinish
            contentId={page.contentId}
            locale={page.locale}
            publicPath={route.publicPath}
          />
          {headings.length === 0 ? null : (
            <MaterialNext title={metadata.title} />
          )}
          <MaterialPagination />
          <PageFooter>
            <DeferredComments slug={route.contentKey} />
          </PageFooter>
          <SheetEntry contextTitle={metadata.title} />
        </Page>
        <PageOutline
          footer={
            <PageOutlineFooter>
              <CommentsButton />
              <ReportButton />
              {page.sourceUrl ? (
                <GithubButton githubUrl={page.sourceUrl} />
              ) : null}
              <ShareButton />
            </PageOutlineFooter>
          }
          header={
            <MaterialHeading
              description={page.headMetadata.description}
              title={metadata.title}
            />
          }
        >
          <SidebarTree data={headings} title={labels.onThisPage} />
        </PageOutline>
      </PageOutlineProvider>
    </MaterialPlacementProvider>
  );
}
