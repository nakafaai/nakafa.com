import { Array as Arr, Option } from "effect";
import type { CurriculumViewRoute } from "@/lib/curriculum/model";
import type { SEOContext } from "@/lib/seo/contract";

/**
 * Builds shared SEO metadata input from one projected curriculum route and the
 * titles of what it lists (`topics`), so its description names its own topics.
 */
export function readCurriculumSeoContext(
  route: CurriculumViewRoute,
  ancestors: readonly CurriculumViewRoute[],
  topics: readonly string[]
): Extract<SEOContext, { type: "curriculum-context" }> {
  const parentTitle = Arr.last(ancestors).pipe(
    Option.map((parent) => parent.title),
    Option.getOrUndefined
  );
  const programTitle = Arr.head(ancestors).pipe(
    Option.map((program) => program.title),
    Option.getOrUndefined
  );
  const programContext =
    programTitle && programTitle !== route.title && programTitle !== parentTitle
      ? programTitle
      : undefined;

  return {
    type: "curriculum-context",
    level: route.level,
    parent: parentTitle,
    program: programContext,
    topics,
    data: {
      title: route.title,
      description: route.materialCardDescription,
    },
  };
}
