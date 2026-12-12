import { COMPANY_IDENTITY } from "@repo/seo/company";
import {
  makeBreadcrumbNodes,
  makeContributorsNode,
} from "@repo/seo/jsonld/node";
import { createFileRoute } from "@tanstack/react-router";
import { cn } from "cn";
import { Array as Arr, Predicate } from "effect";
import { useTranslations } from "use-intl";
import { createTranslator } from "use-intl/core";
import { ContributorPeople } from "@/components/contributor/people";
import { Page } from "@/components/shared/page/frame";
import { pageBodyVariants } from "@/components/shared/page/width";
import { contributors } from "@/lib/data/contributor";
import { readRouteMessages } from "@/lib/i18n/messages.functions";
import { getAppSocialArtwork } from "@/lib/og/app";
import { createBreadcrumbItems } from "@/lib/seo/breadcrumbs";
import { createSeoHead, toRouterHead } from "@/lib/seo/head";
import { readStaticData } from "@/lib/static/data";

/** The contributors page, which names the people who make the content. */
export const Route = createFileRoute("/$locale/_marketing/contributor")({
  loader: async ({ params }) => {
    const messages = await readStaticData(readRouteMessages, {
      locale: params.locale,
      namespaces: ["Common", "Contributor"],
    });
    const t = createTranslator({
      locale: params.locale,
      messages,
      namespace: "Contributor",
    });
    const tCommon = createTranslator({
      locale: params.locale,
      messages,
      namespace: "Common",
    });
    return {
      description: t("description"),
      home: tCommon("home"),
      name: t("title"),
      title: `${t("title")} - ${COMPANY_IDENTITY.brandName}`,
    };
  },
  head: ({ loaderData, params }) =>
    loaderData === undefined
      ? {}
      : toRouterHead(
          createSeoHead({
            canonicalPath: `/${params.locale}/contributor`,
            description: loaderData.description,
            image: getAppSocialArtwork({
              key: "home",
              locale: params.locale,
              publicPath: "",
            }),
            indexable: true,
            jsonLd: [
              ...makeBreadcrumbNodes(
                createBreadcrumbItems(params.locale, [
                  { name: loaderData.home, path: "" },
                  { name: loaderData.name, path: "/contributor" },
                ])
              ),
              makeContributorsNode({
                description: loaderData.description,
                inLanguage: params.locale,
                name: loaderData.name,
                people: Arr.map(
                  contributors,
                  ({ bio, credentials, name, social, username }) => ({
                    credentials: credentials ?? [],
                    ...(bio === undefined
                      ? {}
                      : { description: bio[params.locale] }),
                    name,
                    username,
                    profiles: Arr.filter(
                      [social?.twitter, social?.github, social?.linkedin],
                      Predicate.isNotUndefined
                    ),
                  })
                ),
                url: `${COMPANY_IDENTITY.url}/${params.locale}/contributor`,
              }),
            ],
            kind: "marketing",
            locale: params.locale,
            absoluteTitle: loaderData.title,
            parts: [],
            type: "website",
          })
        ),
  component: ContributorPage,
});

/** The contributors page: its header and every contributor as text, with symmetric vertical rhythm. */
function ContributorPage() {
  const t = useTranslations("Contributor");
  return (
    <Page width="column">
      <section className={cn(pageBodyVariants(), "space-y-8 py-16")}>
        <header className="space-y-3">
          <h1 className="text-4xl leading-tight font-normal tracking-tight text-balance">
            {t("title")}
          </h1>
          <p className="text-muted-foreground text-pretty">
            {t("description")}
          </p>
        </header>
        <ContributorPeople contributors={contributors} />
      </section>
    </Page>
  );
}
