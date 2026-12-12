import {
  makeBreadcrumbNodes,
  makeCollectionPageNode,
} from "@repo/seo/jsonld/node";
import { SITE_ORIGIN } from "@repo/seo/origin";
import { createFileRoute } from "@tanstack/react-router";
import { BreadcrumbHeader } from "@/components/shared/breadcrumb/header";
import { PageStack, PageState } from "@/components/shared/page/body";
import { CatalogPage } from "@/components/shared/page/frame";
import { ComingSoon } from "@/components/shared/upcoming";
import { TryoutHubPageClient } from "@/components/tryout/catalog/hub";
import { readTryoutHubFn } from "@/components/tryout/route/catalog.functions";
import { readTryoutCatalogHeaders } from "@/components/tryout/route/headers";
import { LANDING_TARGET } from "@/lib/routing/target";
import { createSeoHead, toRouterHead } from "@/lib/seo/head";
import { readStaticData } from "@/lib/static/data";

/**
 * The public try-out catalog hub (`/{locale}/try-out`): one card for each published
 * country at HTTP 200, each opening that country's try-out page, so learners and
 * crawlers reach every country's exams from one page that search follows but does
 * not list.
 */
export const Route = createFileRoute("/$locale/_main/try-out/")({
  loader: ({ params }) =>
    readStaticData(readTryoutHubFn, {
      locale: params.locale,
    }),
  head: ({ loaderData, params }) => {
    if (loaderData === undefined) {
      return {};
    }
    const { breadcrumbs, canonicalPath, description, image, items, title } =
      loaderData.head;
    return toRouterHead(
      createSeoHead({
        canonicalPath,
        description,
        image,
        // The hub holds no sets of its own, so search follows it but does not list it (`lib/sitemap/routes.ts`).
        indexable: false,
        jsonLd: [
          ...makeBreadcrumbNodes(breadcrumbs),
          makeCollectionPageNode({
            description,
            items,
            name: title,
            url: new URL(canonicalPath, SITE_ORIGIN).href,
          }),
        ],
        kind: "hub",
        locale: params.locale,
        parts: [title],
        robotsFollow: true,
        type: "website",
      })
    );
  },
  headers: readTryoutCatalogHeaders,
  component: TryoutHubPage,
});

function TryoutHubPage() {
  const route = Route.useLoaderData();
  return (
    <CatalogPage>
      <BreadcrumbHeader
        value={{
          home: LANDING_TARGET,
          homeLabel: route.labels.home,
          items: [{ label: route.title }],
          title: route.title,
        }}
      />
      {route.countries.length > 0 ? (
        <PageStack>
          <TryoutHubPageClient countries={route.countries} />
        </PageStack>
      ) : (
        <PageState>
          <ComingSoon />
        </PageState>
      )}
    </CatalogPage>
  );
}
