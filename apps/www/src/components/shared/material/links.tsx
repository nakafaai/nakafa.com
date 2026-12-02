import { BookOpen01Icon } from "@hugeicons/core-free-icons";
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
import { Array as Arr, Option } from "effect";
import { useTranslations } from "use-intl";
import { CardLinks, PublicPathCardLink } from "@/components/shared/card/link";
import { pageBodyVariants } from "@/components/shared/page/width";
import type { MaterialLinksData } from "@/lib/content/material/links";
import { TargetLink } from "@/lib/routing/link";
import { curriculumPublicPathTarget } from "@/lib/routing/target";

/** Renders one curriculum placement link pill for a lesson page. */
function LessonCurriculumPill({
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
    <li>
      <TargetLink
        className={buttonVariants({ size: "sm", variant: "outline" })}
        target={{ ...target.value, hash }}
        title={label}
      >
        {trail || label}
      </TargetLink>
    </li>
  );
}

/**
 * Contextual internal links rendered below a published lesson body: the parent
 * topic pillar hub, up to six sibling lessons in canonical order, and the
 * curricula where this lesson appears. Purely data-driven with zero client fetches.
 */
export function MaterialLinks({
  links,
}: {
  readonly links: MaterialLinksData;
}) {
  const tSubject = useTranslations("Subject");

  return (
    <section aria-label={tSubject("lesson-links-title")} className="mt-6">
      <div className={pageBodyVariants()}>
        <Card className={links.curricula.length === 0 ? "pb-0" : undefined}>
          <CardHeader>
            <CardTitle>
              <h2 className="font-medium">{tSubject("lesson-links-title")}</h2>
            </CardTitle>
            <CardDescription>
              {tSubject("lesson-links-description", {
                topic: links.topic.title,
              })}
            </CardDescription>
          </CardHeader>
          <CardContent className="border-t px-0">
            <CardLinks>
              <PublicPathCardLink
                arrow="always"
                publicPath={links.topic.publicPath}
                title={links.topic.title}
              >
                <HugeIcons
                  className="text-muted-foreground shrink-0"
                  icon={BookOpen01Icon}
                />
                <span className="flex-1 text-sm font-medium">
                  {tSubject("lesson-links-topic", {
                    topic: links.topic.title,
                  })}
                </span>
              </PublicPathCardLink>
              {Arr.map(links.siblings, (sibling) => (
                <PublicPathCardLink
                  key={sibling.publicPath}
                  publicPath={sibling.publicPath}
                  title={sibling.title}
                >
                  <span className="flex-1 text-sm">{sibling.title}</span>
                </PublicPathCardLink>
              ))}
            </CardLinks>
          </CardContent>
          {links.curricula.length > 0 ? (
            <CardFooter className="flex flex-col items-start gap-2 border-t">
              <p className="text-muted-foreground text-xs font-medium">
                {tSubject("lesson-links-curricula")}
              </p>
              <ul className="flex flex-wrap gap-2">
                {Arr.map(links.curricula, (item) => (
                  <LessonCurriculumPill
                    hash={item.hash}
                    key={`${item.publicPath}#${item.hash}`}
                    label={item.label}
                    publicPath={item.publicPath}
                    trail={item.trail}
                  />
                ))}
              </ul>
            </CardFooter>
          ) : null}
        </Card>
      </div>
    </section>
  );
}
