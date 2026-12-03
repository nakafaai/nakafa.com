import { Array as Arr, Match, Option } from "effect";
import { homeSections } from "@/components/marketing/about/later";
import { schoolSections } from "@/components/marketing/school/later";
import { openLaterCode } from "@/components/marketing/shared/code";
import type { CompareWidget } from "@/lib/marketing/compare";
import { decodeCompareSlug, readCompareProfile } from "@/lib/marketing/compare";

/** Opens one interactive showcase widget section used by a comparison page. */
function openCompareWidget(widget: CompareWidget) {
  return Match.value(widget).pipe(
    Match.when("home-lesson", () => openLaterCode(homeSections.lesson)),
    Match.when("home-nina", () => openLaterCode(homeSections.nina)),
    Match.when("home-tryout", () => openLaterCode(homeSections.tryout)),
    Match.when("school-exams", () => openLaterCode(schoolSections.exams)),
    Match.when("school-forum", () => openLaterCode(schoolSections.forum)),
    Match.when("school-player", () => openLaterCode(schoolSections.player)),
    Match.exhaustive
  );
}

/** Loads the showcase widgets and closing section for a known comparison slug before commit. */
export async function openCompareSections(slug: string) {
  const slugOption = decodeCompareSlug(slug);
  if (Option.isNone(slugOption)) {
    return;
  }
  const profile = readCompareProfile(slugOption.value);
  await Promise.all([
    Promise.all(Arr.map(profile.widgets, openCompareWidget)),
    profile.category === "school"
      ? openLaterCode(schoolSections.closing)
      : openLaterCode(homeSections.closing),
  ]);
}
