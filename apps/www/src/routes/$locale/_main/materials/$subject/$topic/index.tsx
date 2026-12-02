import { Target01Icon } from "@hugeicons/core-free-icons";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@repo/design-system/components/ui/card";
import { HugeIcons } from "@repo/design-system/components/ui/huge-icons";
import { buttonVariants } from "@repo/design-system/lib/button";
import {
  makeBreadcrumbNodes,
  makeCollectionPageNode,
  makeItemListNode,
} from "@repo/seo/jsonld/node";
import { SITE_ORIGIN } from "@repo/seo/origin";
import { createFileRoute, notFound } from "@tanstack/react-router";
import { Array as Arr, Match, Option, Result } from "effect";
import { useTranslations } from "use-intl";
import { BreadcrumbHeader } from "@/components/shared/breadcrumb/header";
import {
  CardLink,
  CardLinks,
  PublicPathCardLink,
} from "@/components/shared/card/link";
import { PageStack } from "@/components/shared/page/body";
import { Page } from "@/components/shared/page/frame";
import { PUBLIC_CONTENT_HEADERS } from "@/lib/content/delivery";
import { readMaterialTopicFn } from "@/lib/content/material/topic.functions";
import { TargetLink } from "@/lib/routing/link";
import {
  CURRICULA_TARGET,
  curriculumPublicPathTarget,
  LANDING_TARGET,
  TRYOUT_TARGET,
} from "@/lib/routing/target";
import { EXACT_ACTIVE_OPTIONS } from "@/lib/routing/tree";
import { createSeoHead, toRouterHead } from "@/lib/seo/head";
import { getOgUrl } from "@/lib/seo/social";
import { readStaticData } from "@/lib/static/data";

/** One curriculum placement row on a material topic pillar hub. */
function TopicPlacementRow({
  hash,
  label,
  publicPath,
  trail,
}: {
  readonly hash: string;
  readonly label: string;
  readonly publicPath: string;
  readonly trail: string;
}) {
  const target = curriculumPublicPathTarget(publicPath);
  if (Option.isNone(target)) {
    return null;
  }
  return (
    <CardLink target={{ ...target.value, hash }} title={label}>
      <div className="flex min-w-0 flex-1 flex-col gap-0.5">
        <h3 className="text-sm font-medium">{label}</h3>
        {trail ? (
          <p className="text-muted-foreground text-xs">{trail}</p>
        ) : null}
      </div>
    </CardLink>
  );
}

/** One signed material topic pillar hub, reached by its subject and topic slugs. */
export const Route = createFileRoute(
  "/$locale/_main/materials/$subject/$topic/"
)({
  loader: async ({ params }) => {
    const read = await readStaticData(readMaterialTopicFn, {
      locale: params.locale,
      subject: params.subject,
      topic: params.topic,
    });
    return Match.value(read).pipe(
      Match.tagsExhaustive({
        Found: ({ page }) => page,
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
      breadcrumbs,
      canonicalPath,
      description,
      lessons,
      locale,
      titleParts,
      topicPath,
      topicTitle,
    } = loaderData;
    const url = new URL(`/${locale}/${topicPath}`, SITE_ORIGIN).href;
    const items = Arr.map(lessons, (lesson) => ({
      ...(lesson.description === undefined
        ? {}
        : { description: lesson.description }),
      name: lesson.title,
      url: new URL(`/${locale}/${lesson.publicPath}`, SITE_ORIGIN).href,
    }));
    return toRouterHead(
      createSeoHead({
        alternates,
        canonicalPath,
        description,
        image: getOgUrl(locale, topicPath),
        indexable: true,
        jsonLd: [
          ...makeBreadcrumbNodes(breadcrumbs),
          makeCollectionPageNode({
            description,
            items,
            name: topicTitle,
            url,
          }),
          makeItemListNode({
            description,
            inLanguage: locale,
            items,
            name: topicTitle,
            url,
          }),
        ],
        kind: "hub",
        locale,
        parts: titleParts,
        type: "website",
      })
    );
  },
  headers: ({ loaderData }) =>
    loaderData === undefined ? undefined : PUBLIC_CONTENT_HEADERS,
  component: MaterialTopicPage,
});

function MaterialTopicPage() {
  const page = Route.useLoaderData();
  const tCommon = useTranslations("Common");
  const tSubject = useTranslations("Subject");

  const trailItems = Arr.filterMap(page.trail, (step) =>
    Option.match(curriculumPublicPathTarget(step.publicPath), {
      onNone: () => Result.failVoid,
      onSome: (target) => Result.succeed({ label: step.label, target }),
    })
  );

  return (
    <Page width="column">
      <BreadcrumbHeader
        value={{
          home: LANDING_TARGET,
          homeLabel: page.labels.home,
          items: [
            { label: page.labels.subject, target: CURRICULA_TARGET },
            ...trailItems,
            { label: page.topicTitle },
          ],
          title: page.topicTitle,
        }}
      />
      <PageStack>
        <Card className="pb-0">
          <CardHeader>
            <CardTitle>
              <h2 className="font-medium">{page.topicTitle}</h2>
            </CardTitle>
            <CardDescription>{page.description}</CardDescription>
          </CardHeader>
          <CardContent className="border-t px-0">
            <CardLinks>
              {Arr.map(page.lessons, (lesson) => (
                <PublicPathCardLink
                  key={lesson.publicPath}
                  publicPath={lesson.publicPath}
                  title={lesson.title}
                >
                  <div className="flex min-w-0 flex-1 flex-col gap-0.5">
                    <h3 className="text-sm font-medium">{lesson.title}</h3>
                    {lesson.description ? (
                      <p className="text-muted-foreground line-clamp-2 text-xs">
                        {lesson.description}
                      </p>
                    ) : null}
                  </div>
                </PublicPathCardLink>
              ))}
            </CardLinks>
          </CardContent>
        </Card>
        {page.placements.length > 0 ? (
          <Card className="pb-0">
            <CardHeader>
              <CardTitle>
                <h2 className="font-medium">
                  {tSubject("topic-curricula-title")}
                </h2>
              </CardTitle>
              <CardDescription>
                {tSubject("topic-curricula-description")}
              </CardDescription>
            </CardHeader>
            <CardContent className="border-t px-0">
              <CardLinks>
                {Arr.map(page.placements, (placement) => (
                  <TopicPlacementRow
                    hash={placement.hash}
                    key={`${placement.publicPath}#${placement.hash}`}
                    label={placement.label}
                    publicPath={placement.publicPath}
                    trail={placement.trail}
                  />
                ))}
              </CardLinks>
            </CardContent>
          </Card>
        ) : null}
        <Card size="sm">
          <CardHeader>
            <CardTitle>
              <h2 className="font-medium">
                {tSubject("topic-practice-title")}
              </h2>
            </CardTitle>
            <CardDescription>
              {tSubject("topic-practice-description")}
            </CardDescription>
          </CardHeader>
          <CardFooter>
            <TargetLink
              activeOptions={EXACT_ACTIVE_OPTIONS}
              className={buttonVariants({ variant: "outline" })}
              target={TRYOUT_TARGET}
            >
              <HugeIcons icon={Target01Icon} />
              {tCommon("try-out")}
            </TargetLink>
          </CardFooter>
        </Card>
      </PageStack>
    </Page>
  );
}
