import { COMPANY_IDENTITY } from "@repo/seo/company";
import {
  makeBreadcrumbNodes,
  makeCollectionPageNode,
} from "@repo/seo/jsonld/node";
import { createFileRoute } from "@tanstack/react-router";
import { Array as Arr } from "effect";
import { CurriculumCardGrid } from "@/components/curriculum/cards";
import { BreadcrumbHeader } from "@/components/shared/breadcrumb/header";
import { PageStack, PageState } from "@/components/shared/page/body";
import { CatalogPage } from "@/components/shared/page/frame";
import { ComingSoon } from "@/components/shared/upcoming";
import { PUBLIC_CONTENT_HEADERS } from "@/lib/content/delivery";
import { readCurriculumIndexFn } from "@/lib/curriculum/catalog.functions";
import { getCurriculumIndexHref } from "@/lib/curriculum/routes";
import { LANDING_TARGET } from "@/lib/routing/target";
import { createSeoHead, toRouterHead } from "@/lib/seo/head";
import { readStaticData } from "@/lib/static/data";

/** The curriculum chooser: every track as a card, with its collection data. */
export const Route = createFileRoute("/$locale/_main/curricula/")({
  loader: ({ params }) =>
    readStaticData(readCurriculumIndexFn, { locale: params.locale }),
  head: ({ loaderData }) => {
    if (loaderData === undefined) {
      return {};
    }
    const {
      breadcrumbs,
      cards,
      description,
      image,
      locale,
      metadataTitle,
      title,
    } = loaderData;
    const indexHref = getCurriculumIndexHref(locale);
    return toRouterHead(
      createSeoHead({
        canonicalPath: `/${locale}/curricula`,
        description,
        image,
        // The chooser lists no lessons of its own, so search follows it but does not list it.
        indexable: false,
        jsonLd: [
          ...makeBreadcrumbNodes(breadcrumbs),
          makeCollectionPageNode({
            description,
            items: Arr.map(cards, ({ route }) => ({
              name: route.title,
              url: `${COMPANY_IDENTITY.url}/${locale}/${route.publicPath}`,
            })),
            name: title,
            url: `${COMPANY_IDENTITY.url}/${locale}${indexHref}`,
          }),
        ],
        kind: "hub",
        locale,
        absoluteTitle: metadataTitle,
        parts: [],
        robotsFollow: true,
        type: "website",
      })
    );
  },
  headers: ({ loaderData }) =>
    loaderData === undefined ? undefined : PUBLIC_CONTENT_HEADERS,
  component: CurriculumIndexPage,
});

function CurriculumIndexPage() {
  const page = Route.useLoaderData();
  return (
    <CatalogPage>
      <BreadcrumbHeader
        value={{
          home: LANDING_TARGET,
          homeLabel: page.labels.home,
          items: [{ label: page.title }],
          title: page.title,
        }}
      />
      {page.cards.length > 0 ? (
        <PageStack>
          <CurriculumCardGrid
            actionLabel={page.actionLabel}
            cards={page.cards}
          />
        </PageStack>
      ) : (
        <PageState>
          <ComingSoon />
        </PageState>
      )}
    </CatalogPage>
  );
}
