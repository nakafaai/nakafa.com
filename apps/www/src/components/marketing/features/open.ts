import { Match, Option } from "effect";
import { homeSections } from "@/components/marketing/about/later";
import { openLaterCode } from "@/components/marketing/shared/code";
import { decodeConsumerFeatureSlug } from "@/lib/marketing/features";

/** Loads the below-the-fold sections for one consumer feature slug before commit. */
export async function openFeatureSections(slug: string) {
  const slugOption = decodeConsumerFeatureSlug(slug);
  if (Option.isNone(slugOption)) {
    return;
  }
  await Match.value(slugOption.value).pipe(
    Match.when("3d-labs", () =>
      Promise.all([
        openLaterCode(homeSections.lesson),
        openLaterCode(homeSections.closing),
      ])
    ),
    Match.when("ai-tutor", () =>
      Promise.all([
        openLaterCode(homeSections.nina),
        openLaterCode(homeSections.closing),
      ])
    ),
    Match.when("curriculum", () => openLaterCode(homeSections.closing)),
    Match.when("for-parents", () =>
      Promise.all([
        openLaterCode(homeSections.privacy),
        openLaterCode(homeSections.lesson),
        openLaterCode(homeSections.closing),
      ])
    ),
    Match.when("practice", () =>
      Promise.all([
        openLaterCode(homeSections.medals),
        openLaterCode(homeSections.memory),
        openLaterCode(homeSections.closing),
      ])
    ),
    Match.when("tryout", () =>
      Promise.all([
        openLaterCode(homeSections.tryout),
        openLaterCode(homeSections.closing),
      ])
    ),
    Match.exhaustive
  );
}
