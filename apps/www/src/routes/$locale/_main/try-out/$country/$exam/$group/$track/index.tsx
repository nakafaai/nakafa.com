import { makeBreadcrumbNodes, makeFaqPageNode } from "@repo/seo/jsonld/node";
import { SITE_ORIGIN } from "@repo/seo/origin";
import { createFileRoute } from "@tanstack/react-router";
import { createTryoutHead } from "@/components/tryout/route/head";

/**
 * A track with no set open: its table and structured guide, which the track's layout draws, and the
 * track's own head, taken from the layout's answer. A set's page has a head of its own,
 * so the track's stays here rather than on the layout, which every set page shares.
 */
export const Route = createFileRoute(
  "/$locale/_main/try-out/$country/$exam/$group/$track/"
)({
  loader: async ({ parentMatchPromise }) => {
    const parent = (await parentMatchPromise).loaderData;
    return parent === undefined
      ? undefined
      : { faq: parent.guide.faq, head: parent.head };
  },
  head: ({ loaderData, params }) => {
    if (loaderData === undefined) {
      return {};
    }
    const { faq, head } = loaderData;
    const faqNodes =
      faq.length > 0
        ? [
            makeFaqPageNode({
              inLanguage: params.locale,
              items: faq,
              url: new URL(head.canonicalPath, SITE_ORIGIN).href,
            }),
          ]
        : [];
    return createTryoutHead({
      alternates: head.alternates,
      canonicalPath: head.canonicalPath,
      description: head.description,
      image: head.image,
      indexable: head.indexable,
      jsonLd: [...makeBreadcrumbNodes(head.breadcrumbs), ...faqNodes],
      locale: params.locale,
      title: head.title,
    });
  },
});
