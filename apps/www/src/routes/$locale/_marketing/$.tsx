import { monospace } from "@repo/design-system/lib/monospace";
import { COMPANY_IDENTITY } from "@repo/seo/company";
import { makeArticleJsonLd } from "@repo/seo/jsonld/article";
import {
  makeBreadcrumbNodes,
  makeFaqPageNode,
  makePlanNode,
} from "@repo/seo/jsonld/node";
import { createFileRoute, notFound } from "@tanstack/react-router";
import { cn } from "cn";
import { Array as Arr, Match, Option } from "effect";
import type { ComponentType, ReactNode } from "react";
import { Suspense, use } from "react";
import { createTranslator } from "use-intl/core";
import { marketingPageCode } from "@/components/marketing/page/code";
import {
  openLaterCode,
  readOpenedCode,
} from "@/components/marketing/shared/code";
import { PageBody } from "@/components/shared/page/body";
import { Page } from "@/components/shared/page/frame";
import { PUBLIC_CONTENT_HEADERS } from "@/lib/content/delivery";
import { readLegalPageFn } from "@/lib/content/page/read.functions";
import { readRouteMessages } from "@/lib/i18n/messages.functions";
import { schoolProductOffers } from "@/lib/marketing/school";
import { getAppSocialArtwork } from "@/lib/og/app";
import { createBreadcrumbItems } from "@/lib/seo/breadcrumbs";
import { createSeoHead, toHeadAlternates, toRouterHead } from "@/lib/seo/head";
import { readStaticData } from "@/lib/static/data";

/** The social image of a legal page, which has no artwork of its own. */
const LEGAL_PAGE_IMAGE = "/og.png";

/** Extra in-app namespaces used by embedded School product showcases. */
const MARKETING_SHOWCASE_NAMESPACES = [
  "Classroom",
  "Common",
  "Emoji",
  "Exams",
] as const;

/**
 * A signed site page authored in Aksara under its own public path in each
 * locale. Legal pages render inside the calm monospace column. Marketing and
 * comparison pages draw their hero from metadata, their plain MDX body in the
 * reading column with full-width live product showcases, at least 5 structured
 * FAQs, and the matching consumer or School closing band.
 */
export const Route = createFileRoute("/$locale/_marketing/$")({
  loader: async ({ params, preload }) => {
    const facts = await readStaticData(readLegalPageFn, {
      locale: params.locale,
      publicPath: params._splat ?? "",
    });
    return Match.value(facts).pipe(
      Match.tagsExhaustive({
        Legal: (legal) => Promise.resolve(legal),
        Marketing: async (marketing) => {
          const [inApp] = await Promise.all([
            readStaticData(readRouteMessages, {
              locale: params.locale,
              namespaces: MARKETING_SHOWCASE_NAMESPACES,
            }),
            openLaterCode(marketingPageCode),
            preload
              ? Promise.resolve()
              : import("@/components/marketing/page/later").then(
                  ({ openMarketingClosing }) =>
                    openMarketingClosing(marketing.audience)
                ),
          ]);
          const tCommon = createTranslator({
            locale: params.locale,
            messages: inApp,
            namespace: "Common",
          });
          return {
            ...marketing,
            breadcrumb: { home: tCommon("home"), school: tCommon("school") },
            inApp,
          };
        },
        Missing: () => {
          throw notFound();
        },
      })
    );
  },
  head: ({ loaderData, params }) => {
    if (loaderData === undefined) {
      return {};
    }
    if (loaderData._tag === "Marketing") {
      const {
        alternates,
        audience,
        breadcrumb,
        canonicalPath,
        faqs,
        metadata,
      } = loaderData;
      const isSchool = audience === "school";
      const url = `${COMPANY_IDENTITY.url}${canonicalPath}`;
      const image = getAppSocialArtwork({
        key: isSchool ? "school" : "landing",
        locale: params.locale,
        publicPath: isSchool ? "school" : "",
      });
      const relativePath = canonicalPath.slice(`/${params.locale}`.length);
      const page = { name: metadata.title, path: relativePath };
      const breadcrumbs = isSchool
        ? [
            { name: breadcrumb.home, path: "" },
            { name: breadcrumb.school, path: "/school" },
            page,
          ]
        : [{ name: breadcrumb.home, path: "" }, page];
      return toRouterHead(
        createSeoHead({
          alternates: toHeadAlternates(alternates),
          canonicalPath,
          description: metadata.description,
          image,
          indexable: true,
          jsonLd: [
            ...makeBreadcrumbNodes(
              createBreadcrumbItems(params.locale, breadcrumbs)
            ),
            makeFaqPageNode({
              inLanguage: params.locale,
              items: faqs,
              url,
            }),
            ...(isSchool
              ? Arr.map(schoolProductOffers, (product) =>
                  makePlanNode({
                    description: metadata.description,
                    image: new URL(image, COMPANY_IDENTITY.url).href,
                    name: product.name,
                    offers: product.offers,
                    url: `${COMPANY_IDENTITY.url}/${params.locale}/school/pricing`,
                  })
                )
              : []),
          ],
          kind: "marketing",
          locale: params.locale,
          parts: [metadata.title],
          type: "website",
        })
      );
    }
    const { canonicalPath, metadata } = loaderData;
    return toRouterHead(
      createSeoHead({
        alternates: toHeadAlternates(loaderData.alternates),
        canonicalPath,
        description: metadata.description,
        image: LEGAL_PAGE_IMAGE,
        indexable: true,
        jsonLd: [
          makeArticleJsonLd({
            authors: [],
            dates: metadata,
            description: metadata.description,
            headline: metadata.title,
            image: LEGAL_PAGE_IMAGE,
            locale: params.locale,
            path: canonicalPath,
            trails: [
              [{ name: COMPANY_IDENTITY.brandName, path: `/${params.locale}` }],
            ],
          }),
        ],
        kind: "legal",
        locale: params.locale,
        parts: [metadata.title],
        type: "website",
      })
    );
  },
  headers: ({ loaderData }) =>
    loaderData === undefined ? undefined : PUBLIC_CONTENT_HEADERS,
  component: SitePage,
});

/**
 * Renders a calm legal page or a signed marketing page. The marketing view loads
 * apart (`marketingPageCode`), and the loader opens it before the page commits,
 * so a navigation draws it at once. While React takes over a static page, the
 * boundary keeps the server's HTML until the view's code is here.
 */
function SitePage() {
  const data = Route.useLoaderData();
  if (data._tag === "Marketing") {
    return (
      <Suspense fallback={null}>
        <MarketingView>{(MarketingPage) => <MarketingPage />}</MarketingView>
      </Suspense>
    );
  }
  return (
    <Page width="column">
      <PageBody>
        <div className={cn(monospace, "py-16")}>{data.body}</div>
      </PageBody>
    </Page>
  );
}

/** Hands the signed marketing view to its caller once its code is here. */
function MarketingView({
  children,
}: {
  children: (View: ComponentType) => ReactNode;
}) {
  return children(
    Option.isSome(marketingPageCode.component)
      ? marketingPageCode.component.value
      : use(readOpenedCode(marketingPageCode))
  );
}
