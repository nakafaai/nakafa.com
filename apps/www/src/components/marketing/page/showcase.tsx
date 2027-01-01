"use client";

import type { MarketingShowcase } from "@nakafa/aksara-contracts/visual/marketing";
import { lazy } from "@repo/design-system/lib/lazy";
import { Match } from "effect";
import { Suspense } from "react";

const CurriculaShowcase = lazy(() =>
  import("@/components/marketing/page/list").then((module) => ({
    default: module.MarketingCurriculaShowcase,
  }))
);

const LessonShowcase = lazy(() =>
  import("@/components/marketing/about/lesson").then((module) => ({
    default: module.Lesson,
  }))
);
const LetterShowcase = lazy(() =>
  import("@/components/marketing/about/letter").then((module) => ({
    default: module.Letter,
  }))
);
const MedalsShowcase = lazy(() =>
  import("@/components/marketing/about/medals").then((module) => ({
    default: module.Medals,
  }))
);
const MemoryShowcase = lazy(() =>
  import("@/components/marketing/about/memory").then((module) => ({
    default: module.Memory,
  }))
);
const NinaShowcase = lazy(() =>
  import("@/components/marketing/about/nina/section").then((module) => ({
    default: module.NinaSection,
  }))
);
const PrivacyShowcase = lazy(() =>
  import("@/components/marketing/about/privacy").then((module) => ({
    default: module.Privacy,
  }))
);
const TryoutShowcase = lazy(() =>
  import("@/components/marketing/about/tryout").then((module) => ({
    default: module.Tryout,
  }))
);
const SchoolExamsShowcase = lazy(() =>
  import("@/components/marketing/school/features/exams").then((module) => ({
    default: module.SchoolExams,
  }))
);
const SchoolForumShowcase = lazy(() =>
  import("@/components/marketing/school/features/forum").then((module) => ({
    default: module.SchoolForum,
  }))
);
const SchoolInsightShowcase = lazy(() =>
  import("@/components/marketing/school/features/insight").then((module) => ({
    default: module.SchoolInsight,
  }))
);
const SchoolLibraryShowcase = lazy(() =>
  import("@/components/marketing/school/features/library").then((module) => ({
    default: module.SchoolLibrary,
  }))
);
const SchoolParentsShowcase = lazy(() =>
  import("@/components/marketing/school/features/parents").then((module) => ({
    default: module.SchoolParents,
  }))
);
const SchoolPlayerShowcase = lazy(() =>
  import("@/components/marketing/school/features/player").then((module) => ({
    default: module.SchoolPlayer,
  }))
);
const SchoolReportsShowcase = lazy(() =>
  import("@/components/marketing/school/features/reports").then((module) => ({
    default: module.SchoolReports,
  }))
);
const SchoolTasksShowcase = lazy(() =>
  import("@/components/marketing/school/features/tasks").then((module) => ({
    default: module.SchoolTasks,
  }))
);
const SchoolYearShowcase = lazy(() =>
  import("@/components/marketing/school/features/year").then((module) => ({
    default: module.SchoolYear,
  }))
);

/**
 * Lazily renders one live interactive Nakafa product showcase inside an
 * Aksara-authored marketing page so each route loads only the widget it shows.
 * It spans the full width of the page (`MarketingPageBody`), like the same
 * band on the home and School pages.
 */
export function ProductShowcase({
  showcase,
}: {
  readonly showcase: MarketingShowcase;
}) {
  return (
    <div className="mx-[calc(50%-50cqw)]">
      <Suspense fallback={null}>
        {Match.value(showcase).pipe(
          Match.when("curricula", () => <CurriculaShowcase />),
          Match.when("lesson", () => <LessonShowcase />),
          Match.when("letter", () => <LetterShowcase />),
          Match.when("medals", () => <MedalsShowcase />),
          Match.when("memory", () => <MemoryShowcase />),
          Match.when("nina", () => <NinaShowcase />),
          Match.when("privacy", () => <PrivacyShowcase />),
          Match.when("school-exams", () => <SchoolExamsShowcase />),
          Match.when("school-forum", () => <SchoolForumShowcase />),
          Match.when("school-insight", () => <SchoolInsightShowcase />),
          Match.when("school-library", () => <SchoolLibraryShowcase />),
          Match.when("school-parents", () => <SchoolParentsShowcase />),
          Match.when("school-player", () => <SchoolPlayerShowcase />),
          Match.when("school-reports", () => <SchoolReportsShowcase />),
          Match.when("school-tasks", () => <SchoolTasksShowcase />),
          Match.when("school-year", () => <SchoolYearShowcase />),
          Match.when("tryout", () => <TryoutShowcase />),
          Match.exhaustive
        )}
      </Suspense>
    </div>
  );
}
