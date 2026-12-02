import { COMPANY_IDENTITY } from "@repo/seo/company";
import {
  makeBreadcrumbNodes,
  makeCollectionPageNode,
} from "@repo/seo/jsonld/node";
import { createFileRoute, notFound, redirect } from "@tanstack/react-router";
import { Array as Arr, Match, Schema } from "effect";
import { useTranslations } from "use-intl";
import { getArticleCategoryIcons } from "@/components/articles/category";
import { ArticleNext } from "@/components/articles/next";
import { BreadcrumbHeader } from "@/components/shared/breadcrumb/header";
import { crumbSiblings } from "@/components/shared/breadcrumb/pages";
import { CardArticle } from "@/components/shared/card/article";
import { ContainerList } from "@/components/shared/card/list";
import { PageStack } from "@/components/shared/page/body";
import { Page } from "@/components/shared/page/frame";
import { readArticleCategoryFn } from "@/lib/content/article/listing.functions";
import { ArticlePageSearchSchema } from "@/lib/content/article/query";
import { PUBLIC_CONTENT_HEADERS } from "@/lib/content/delivery";
import {
  ARTICLES_TARGET,
  articleCategoryTarget,
  LANDING_TARGET,
} from "@/lib/routing/target";
import { createSeoHead, toRouterHead } from "@/lib/seo/head";
import { getOgUrl } from "@/lib/seo/social";
import { readStaticData } from "@/lib/static/data";

/** One article category: its cards, its pages and its collection data. */
export const Route = createFileRoute("/$locale/_main/articles/$category/")({
  validateSearch: Schema.toStandardSchemaV1(ArticlePageSearchSchema),
  loaderDeps: ({ search }) => ({
    cursor: search.cursor,
    manifest: search.manifest,
    release: search.release,
  }),
  loader: async ({ params, deps }) => {
    const read = await readStaticData(readArticleCategoryFn, {
      ...deps,
      category: params.category,
      locale: params.locale,
    });
    return Match.value(read).pipe(
      Match.tagsExhaustive({
        Found: ({ page }) => page,
        NotFound: () => {
          throw notFound();
        },
        Redirect: () => {
          throw redirect({
            params: { category: params.category, locale: params.locale },
            statusCode: 307,
            to: "/$locale/articles/$category",
          });
        },
      })
    );
  },
  head: ({ loaderData }) => {
    if (loaderData === undefined) {
      return {};
    }
    const {
      articles,
      breadcrumbs,
      categoryPath,
      description,
      label,
      locale,
      searchTitle,
    } = loaderData;
    const url = `${COMPANY_IDENTITY.url}/${locale}${categoryPath}`;
    return toRouterHead(
      createSeoHead({
        alternates: loaderData.alternates,
        canonicalPath: `/${locale}${categoryPath}`,
        description,
        image: getOgUrl(locale, categoryPath),
        indexable: true,
        jsonLd: [
          ...makeBreadcrumbNodes(breadcrumbs),
          makeCollectionPageNode({
            description,
            items: Arr.map(articles, (article) => ({
              name: article.title,
              url: `${COMPANY_IDENTITY.url}/${locale}/${article.publicPath}`,
            })),
            name: label,
            url,
          }),
        ],
        kind: "hub",
        locale,
        parts: [searchTitle],
        type: "website",
      })
    );
  },
  headers: ({ loaderData }) =>
    loaderData === undefined ? undefined : PUBLIC_CONTENT_HEADERS,
  component: ArticleCategoryPage,
});

function ArticleCategoryPage() {
  const page = Route.useLoaderData();
  const tCommon = useTranslations("Common");
  return (
    <Page width="column">
      <BreadcrumbHeader
        value={{
          home: LANDING_TARGET,
          homeLabel: tCommon("home"),
          items: [
            { label: tCommon("articles"), target: ARTICLES_TARGET },
            {
              label: page.label,
              siblings: crumbSiblings({
                label: tCommon("menu-categories"),
                options: Arr.zipWith(
                  page.categories,
                  getArticleCategoryIcons(page.categories),
                  ({ route, title }, icon) => ({
                    current: route === page.routeSlug,
                    icon,
                    label: title,
                    target: articleCategoryTarget(route),
                  })
                ),
              }),
            },
          ],
          title: page.label,
        }}
      />
      <PageStack>
        <ContainerList>
          {Arr.map(page.articles, (article) => (
            <CardArticle article={article} key={article.publicPath} />
          ))}
        </ContainerList>
        {page.nextSearch ? (
          <ArticleNext category={page.routeSlug} search={page.nextSearch} />
        ) : null}
      </PageStack>
    </Page>
  );
}
