import {
  BookOpenTextIcon,
  Books02Icon,
  LibraryBigIcon,
  Target01Icon,
} from "@hugeicons/core-free-icons";
import { useRequired } from "@repo/design-system/hooks/required";
import { cn } from "cn";
import { Array as Arr, Option } from "effect";
import { createContext } from "react";
import { useTranslations } from "use-intl";
import { pageRowVariants } from "@/components/shared/page/width";
import { SubjectItem } from "@/components/shared/subject/item";
import { SubjectList } from "@/components/shared/subject/list";
import { getTryoutSubjectIcons } from "@/components/tryout/catalog/icons";
import type { TrackGuide } from "@/components/tryout/catalog/overview";
import {
  formatRange,
  formatSetCount,
} from "@/components/tryout/catalog/overview";
import { getTryoutPublicPathTarget } from "@/components/tryout/route/path";
import {
  CURRICULA_TARGET,
  curriculumPublicPathTarget,
  TRYOUT_TARGET,
} from "@/lib/routing/target";

/** Provides one track's structured overview, subtest list, study links, and FAQ. */
const TrackGuideContext = createContext<TrackGuide | null>(null);

/** Reads the track guide inside one of its sections. */
function useTrackGuide() {
  return useRequired(TrackGuideContext, "useTrackGuide");
}

/**
 * Renders the structured landing guide below a track's set table: an exam overview with live
 * counts, the subtest breakdown, contextual links to Nakafa's curricula and related exams, and
 * truthful FAQs derived solely from the active signed release.
 */
export function TryoutTrackGuide({ guide }: { readonly guide: TrackGuide }) {
  return (
    <TrackGuideContext value={guide}>
      <div
        className={cn(
          pageRowVariants(),
          "flex shrink-0 flex-col gap-8 pt-2 pb-10"
        )}
      >
        <TrackOverviewSection />
        <TrackSubtestsSection />
        <TrackStudyLinksSection />
        <TrackRelatedExamsSection />
        <TrackFaqSection />
      </div>
    </TrackGuideContext>
  );
}

/** Concise exam overview paragraph and 4-column tabular fact strip. */
function TrackOverviewSection() {
  const guide = useTrackGuide();
  const t = useTranslations("Tryouts");
  const tCommon = useTranslations("Common");
  const hasStats =
    guide.questionRange !== null && guide.durationMinutesRange !== null;
  const summary =
    guide.description ??
    (hasStats
      ? t("guide-overview-summary", {
          exam: guide.examName,
          minutes: formatRange(guide.durationMinutesRange),
          questions: formatRange(guide.questionRange),
          sets: formatSetCount(guide.setCount, guide.hasMoreSets),
        })
      : undefined);

  return (
    <section
      aria-labelledby="track-guide-overview"
      className="flex flex-col gap-4"
    >
      <div className="flex flex-col gap-1.5">
        <h2
          className="text-base font-medium tracking-tight"
          id="track-guide-overview"
        >
          {t("guide-overview-title", { exam: guide.examName })}
        </h2>
        {summary === undefined ? null : (
          <p className="text-muted-foreground text-sm text-pretty">{summary}</p>
        )}
      </div>
      {hasStats ? (
        <dl className="bg-card text-card-foreground grid grid-cols-2 gap-4 rounded-xl border p-4 shadow-xs sm:grid-cols-4">
          <div className="flex flex-col gap-1">
            <dt className="text-muted-foreground text-xs">
              {t("guide-stat-sets")}
            </dt>
            <dd className="text-base font-medium tabular-nums">
              {formatSetCount(guide.setCount, guide.hasMoreSets)}
            </dd>
          </div>
          <div className="flex flex-col gap-1">
            <dt className="text-muted-foreground text-xs">
              {tCommon("exam-questions")}
            </dt>
            <dd className="text-base font-medium tabular-nums">
              {formatRange(guide.questionRange)}
            </dd>
          </div>
          <div className="flex flex-col gap-1">
            <dt className="text-muted-foreground text-xs">
              {t("set-column-duration")}
            </dt>
            <dd className="text-base font-medium tabular-nums">
              {guide.durationMinutesRange.min === guide.durationMinutesRange.max
                ? t("set-duration-minutes", {
                    minutes: guide.durationMinutesRange.max,
                  })
                : `${guide.durationMinutesRange.min}-${t("set-duration-minutes", { minutes: guide.durationMinutesRange.max })}`}
            </dd>
          </div>
          <div className="flex flex-col gap-1">
            <dt className="text-muted-foreground text-xs">
              {t("parts-title")}
            </dt>
            <dd className="text-base font-medium tabular-nums">
              {guide.subtests.length}
            </dd>
          </div>
        </dl>
      ) : null}
    </section>
  );
}

/** Gapless bordered list of every subtest or section in the track with its real counts. */
function TrackSubtestsSection() {
  const guide = useTrackGuide();
  const t = useTranslations("Tryouts");
  if (guide.subtests.length === 0) {
    return null;
  }

  return (
    <section
      aria-labelledby="track-guide-subtests"
      className="flex flex-col gap-3"
    >
      <h2
        className="text-base font-medium tracking-tight"
        id="track-guide-subtests"
      >
        {t("guide-subtests-title")}
      </h2>
      <ol className="bg-card text-card-foreground divide-y rounded-xl border shadow-xs">
        {Arr.map(guide.subtests, (subtest, index) => (
          <li
            className="flex flex-wrap items-start justify-between gap-x-4 gap-y-1 p-4"
            key={subtest.sectionKey}
          >
            <div className="flex min-w-0 flex-1 items-start gap-3">
              <span className="text-muted-foreground mt-0.5 text-xs font-medium tabular-nums">
                {index + 1}
              </span>
              <div className="flex min-w-0 flex-1 flex-col gap-1">
                <span className="text-sm font-medium">{subtest.title}</span>
                {subtest.description === undefined ? null : (
                  <p className="text-muted-foreground text-xs text-pretty">
                    {subtest.description}
                  </p>
                )}
              </div>
            </div>
            <span className="text-muted-foreground shrink-0 text-xs tabular-nums">
              {t("set-facts", {
                count: subtest.questionCount,
                minutes: subtest.minutes,
              })}
            </span>
          </li>
        ))}
      </ol>
    </section>
  );
}

/** Contextual internal links into Nakafa's published curricula and subject hubs. */
function TrackStudyLinksSection() {
  const guide = useTrackGuide();
  const t = useTranslations("Tryouts");

  return (
    <section
      aria-labelledby="track-guide-study"
      className="flex flex-col gap-3"
    >
      <h2
        className="text-base font-medium tracking-tight"
        id="track-guide-study"
      >
        {t("guide-study-title")}
      </h2>
      <SubjectList>
        {Arr.map(guide.curricula, (curriculum) =>
          Option.match(curriculumPublicPathTarget(curriculum.publicPath), {
            onNone: () => null,
            onSome: (target) => (
              <SubjectItem
                icon={BookOpenTextIcon}
                key={curriculum.publicPath}
                label={curriculum.title}
                labelElement="span"
                target={target}
              />
            ),
          })
        )}
        <SubjectItem
          icon={Books02Icon}
          label={t("guide-all-curricula")}
          labelElement="span"
          target={CURRICULA_TARGET}
        />
      </SubjectList>
    </section>
  );
}

/** Internal links to sibling tracks in the same exam group, parent country, and try-out hub. */
function TrackRelatedExamsSection() {
  const guide = useTrackGuide();
  const t = useTranslations("Tryouts");

  return (
    <section
      aria-labelledby="track-guide-related"
      className="flex flex-col gap-3"
    >
      <h2
        className="text-base font-medium tracking-tight"
        id="track-guide-related"
      >
        {t("guide-related-title")}
      </h2>
      <SubjectList>
        {Arr.map(guide.siblings, (sibling) =>
          Option.match(getTryoutPublicPathTarget(sibling.publicPath), {
            onNone: () => null,
            onSome: (target) => {
              const [icon] = getTryoutSubjectIcons(sibling.trackKey);
              return (
                <SubjectItem
                  icon={icon}
                  key={sibling.publicPath}
                  label={sibling.title}
                  labelElement="span"
                  target={target}
                />
              );
            },
          })
        )}
        {Option.match(getTryoutPublicPathTarget(guide.country.publicPath), {
          onNone: () => null,
          onSome: (target) => (
            <SubjectItem
              icon={LibraryBigIcon}
              label={guide.country.title}
              labelElement="span"
              target={target}
            />
          ),
        })}
        <SubjectItem
          icon={Target01Icon}
          label={t("guide-all-tryouts")}
          labelElement="span"
          target={TRYOUT_TARGET}
        />
      </SubjectList>
    </section>
  );
}

/** Visible Q&A list whose exact questions and answers are mirrored in FAQPage JSON-LD. */
function TrackFaqSection() {
  const guide = useTrackGuide();
  const t = useTranslations("Tryouts");
  if (guide.faq.length === 0) {
    return null;
  }

  return (
    <section aria-labelledby="track-guide-faq" className="flex flex-col gap-3">
      <h2 className="text-base font-medium tracking-tight" id="track-guide-faq">
        {t("guide-faq-title")}
      </h2>
      <dl className="bg-card text-card-foreground divide-y rounded-xl border shadow-xs">
        {Arr.map(guide.faq, (item) => (
          <div className="flex flex-col gap-1.5 p-4" key={item.question}>
            <dt className="text-sm font-medium text-pretty">{item.question}</dt>
            <dd className="text-muted-foreground text-sm text-pretty">
              {item.answer}
            </dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
