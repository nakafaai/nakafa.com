import { makeBreadcrumbNodes } from "@repo/seo/jsonld/node";
import { createFileRoute, notFound } from "@tanstack/react-router";
import { PageStack } from "@/components/shared/page/body";
import { CatalogPage } from "@/components/shared/page/frame";
import { TryoutCountryPageClient } from "@/components/tryout/catalog/country";
import { TryoutTrailHeader } from "@/components/tryout/catalog/trail";
import { readTryoutCountryFn } from "@/components/tryout/route/catalog.functions";
import { createTryoutHead } from "@/components/tryout/route/head";
import { readTryoutCatalogHeaders } from "@/components/tryout/route/headers";
import { readStaticData } from "@/lib/static/data";

/** One country of the try-out catalog: its exam families. */
export const Route = createFileRoute("/$locale/_main/try-out/$country/")({
  loader: async ({ params }) => {
    const route = await readStaticData(readTryoutCountryFn, {
      country: params.country,
      locale: params.locale,
    });
    if (route.kind === "notFound") {
      throw notFound();
    }
    return route;
  },
  head: ({ loaderData, params }) =>
    loaderData === undefined
      ? {}
      : createTryoutHead({
          alternates: loaderData.head.alternates,
          canonicalPath: loaderData.head.canonicalPath,
          description: loaderData.head.description,
          image: loaderData.head.image,
          // A hub holds no sets of its own, so search follows it but does not list it (`isTryoutHubPath`).
          indexable: false,
          jsonLd: makeBreadcrumbNodes(loaderData.head.breadcrumbs),
          locale: params.locale,
          robotsFollow: true,
          title: loaderData.head.title,
        }),
  headers: readTryoutCatalogHeaders,
  component: TryoutCountryPage,
});

function TryoutCountryPage() {
  const route = Route.useLoaderData();
  return (
    <CatalogPage>
      <TryoutTrailHeader
        labels={route.labels}
        title={route.title}
        trail={route.trail}
      />
      <PageStack>
        <TryoutCountryPageClient page={{ exams: route.exams }} />
      </PageStack>
    </CatalogPage>
  );
}
