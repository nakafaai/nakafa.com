import { COMPANY_IDENTITY } from "@repo/seo/company";
import {
  makeBreadcrumbNodes,
  makeCollectionPageNode,
} from "@repo/seo/jsonld/node";
import { createFileRoute } from "@tanstack/react-router";
import { Array as Arr } from "effect";
import { useTranslations } from "use-intl";
import { BreadcrumbHeader } from "@/components/shared/breadcrumb/header";
import { PageStack } from "@/components/shared/page/body";
import { Page } from "@/components/shared/page/frame";
import { QuranSurahCatalog } from "@/components/shared/quran/catalog";
import {
  TableFiltersProvider,
  TableSearch,
} from "@/components/shared/table/toolbar";
import { PUBLIC_CONTENT_HEADERS } from "@/lib/content/delivery";
import { readQuranIndexFn } from "@/lib/content/quran/catalog.functions";
import { LANDING_TARGET } from "@/lib/routing/target";
import { createSeoHead, toRouterHead } from "@/lib/seo/head";
import { readStaticData } from "@/lib/static/data";

/**
 * The Quran index: every surah, in order, as one link list under the page's
 * breadcrumb, which a search in the header narrows in the browser. The
 * description stands in the head and the structured data only.
 */
export const Route = createFileRoute("/$locale/_main/quran/")({
  loader: ({ params }) =>
    readStaticData(readQuranIndexFn, { locale: params.locale }),
  head: ({ loaderData }) => {
    if (loaderData === undefined) {
      return {};
    }
    const { breadcrumbs, description, image, locale, surahs, title } =
      loaderData;
    const url = `${COMPANY_IDENTITY.url}/${locale}/quran`;
    return toRouterHead(
      createSeoHead({
        canonicalPath: `/${locale}/quran`,
        description,
        image,
        // The Quran's text and translations come from third parties (Tanzil and
        // QuranEnc), so the page serves readers and stays out of search indexes.
        indexable: false,
        jsonLd: [
          ...makeBreadcrumbNodes(breadcrumbs),
          makeCollectionPageNode({
            description,
            items: Arr.map(surahs, (surah) => ({
              name: surah.title,
              url: `${url}/${surah.number}`,
            })),
            name: title,
            url,
          }),
        ],
        kind: "hub",
        locale,
        parts: [title],
        type: "book",
      })
    );
  },
  headers: ({ loaderData }) =>
    loaderData === undefined ? undefined : PUBLIC_CONTENT_HEADERS,
  component: QuranIndexPage,
});

function QuranIndexPage() {
  const page = Route.useLoaderData();
  const t = useTranslations("Holy");
  const tCommon = useTranslations("Common");
  return (
    <TableFiltersProvider>
      <Page width="column">
        <BreadcrumbHeader
          value={{
            action: <TableSearch placeholder={t("search-surah")} />,
            home: LANDING_TARGET,
            homeLabel: tCommon("home"),
            items: [{ label: page.title }],
            title: page.title,
          }}
        />
        <PageStack>
          <QuranSurahCatalog surahs={page.surahs} />
        </PageStack>
      </Page>
    </TableFiltersProvider>
  );
}
