import { Match, Option } from "effect";
import { schoolSections } from "@/components/marketing/school/later";
import { openLaterCode } from "@/components/marketing/shared/code";
import { decodeSchoolCapabilitySlug } from "@/lib/marketing/features";

/** Loads the below-the-fold sections for one Nakafa School capability slug before commit. */
export async function openSchoolCapabilitySections(slug: string) {
  const slugOption = decodeSchoolCapabilitySlug(slug);
  if (Option.isNone(slugOption)) {
    return;
  }
  await Match.value(slugOption.value).pipe(
    Match.when("classroom", () =>
      Promise.all([
        openLaterCode(schoolSections.forum),
        openLaterCode(schoolSections.tasks),
        openLaterCode(schoolSections.library),
        openLaterCode(schoolSections.closing),
      ])
    ),
    Match.when("exams", () =>
      Promise.all([
        openLaterCode(schoolSections.exams),
        openLaterCode(schoolSections.player),
        openLaterCode(schoolSections.closing),
      ])
    ),
    Match.when("insight", () =>
      Promise.all([
        openLaterCode(schoolSections.insight),
        openLaterCode(schoolSections.closing),
      ])
    ),
    Match.when("parents", () =>
      Promise.all([
        openLaterCode(schoolSections.parents),
        openLaterCode(schoolSections.closing),
      ])
    ),
    Match.when("reports", () =>
      Promise.all([
        openLaterCode(schoolSections.reports),
        openLaterCode(schoolSections.closing),
      ])
    ),
    Match.when("security", () =>
      Promise.all([
        openLaterCode(schoolSections.year),
        openLaterCode(schoolSections.closing),
      ])
    ),
    Match.exhaustive
  );
}
