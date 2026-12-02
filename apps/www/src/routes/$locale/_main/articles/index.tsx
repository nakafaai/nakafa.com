import { makeBreadcrumbNodes } from "@repo/seo/jsonld/node";
import { createFileRoute, notFound, redirect } from "@tanstack/react-router";
import { Array as Arr, Match, Schema } from "effect";
import { useTranslations } from "use-intl";
import { getArticleCategoryIcons } from "@/components/articles/category";
import { ArticleNext } from "@/components/articles/next";
import { BreadcrumbHeader } from "@/components/shared/breadcrumb/header";
import { PageStack } from "@/components/shared/page/body";
import { Page } from "@/components/shared/page/frame";
import { SubjectItem } from "@/components/shared/subject/item";
import { SubjectList } from "@/components/shared/subject/list";
import { readArticleIndexFn } from "@/lib/content/article/listing.functions";
import { ArticlePageSearchSchema } from "@/lib/content/article/query";
import { PUBLIC_CONTENT_HEADERS } from "@/lib/content/delivery";
import { articleCategoryTarget, LANDING_TARGET } from "@/lib/routing/target";
import { createSeoHead, toRouterHead } from "@/lib/seo/head";
import { getOgUrl } from "@/lib/seo/social";
import { readStaticData } from "@/lib/static/data";

/** The article categories of one locale, with the cursor the reader asks for. */
export const Route = createFileRoute("/$locale/_main/articles/")({
  validateSearch: Schema.toStandardSchemaV1(ArticlePageSearchSchema),
  loaderDeps: ({ search }) => ({
    cursor: search.cursor,
    manifest: search.manifest,
    release: search.release,
  }),
  loader: async ({ params, deps }) => {
    const read = await readStaticData(readArticleIndexFn, {
      ...deps,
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
            params: { locale: params.locale },
            statusCode: 307,
            to: "/$locale/articles",
          });
        },
      })
    );
  },
  head: ({ loaderData }) => {
    if (loaderData === undefined) {
      return {};
    }
    return toRouterHead(
      createSeoHead({
        canonicalPath: `/${loaderData.locale}/articles`,
        description: loaderData.description,
        image: getOgUrl(loaderData.locale, "/articles"),
        indexable: true,
        jsonLd: makeBreadcrumbNodes(loaderData.breadcrumbs),
        kind: "hub",
        locale: loaderData.locale,
        parts: [loaderData.title],
        type: "website",
      })
    );
  },
  headers: ({ loaderData }) =>
    loaderData === undefined ? undefined : PUBLIC_CONTENT_HEADERS,
  component: ArticleIndexPage,
});

function ArticleIndexPage() {
  const page = Route.useLoaderData();
  const tCommon = useTranslations("Common");
  return (
    <Page width="column">
      <BreadcrumbHeader
        value={{
          home: LANDING_TARGET,
          homeLabel: tCommon("home"),
          items: [{ label: page.title }],
          title: page.title,
        }}
      />
      <PageStack>
        <SubjectList>
          {Arr.zipWith(
            page.categories,
            getArticleCategoryIcons(page.categories),
            ({ route, title }, icon) => (
              <SubjectItem
                icon={icon}
                key={route}
                label={title}
                target={articleCategoryTarget(route)}
              />
            )
          )}
        </SubjectList>
        {page.nextSearch ? <ArticleNext search={page.nextSearch} /> : null}
      </PageStack>
    </Page>
  );
}
