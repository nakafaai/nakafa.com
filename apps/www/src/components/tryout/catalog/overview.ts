import { SectionVisibilitySchema } from "@nakafa/aksara-contracts/assessment/catalog";
import { Array as Arr, Option, Schema } from "effect";
import { readSetSections } from "@/components/tryout/set/sections";

/** Seconds per minute, used to convert published section and set limits to minutes. */
const SECONDS_PER_MINUTE = 60;

/** Maximum number of contextual curriculum links shown when falling back to all published curricula. */
const MAX_RELATED_CURRICULA = 4;

/** One subtest or part of a track, derived from its published sets' sections. */
const TrackSubtestSchema = Schema.Struct({
  description: Schema.optionalKey(Schema.String),
  minutes: Schema.Finite,
  questionCount: Schema.Finite,
  sectionKey: Schema.String,
  title: Schema.String,
});

/** One internal navigation link rendered in the Track Hub guide. */
const TrackLinkSchema = Schema.Struct({
  publicPath: Schema.String,
  title: Schema.String,
});

/** One sibling track link in the same exam group, carrying its key for domain icon lookup. */
const TrackSiblingSchema = Schema.Struct({
  publicPath: Schema.String,
  title: Schema.String,
  trackKey: Schema.String,
});

/** One question and answer of the Track Hub FAQ, rendered visibly and mirrored in FAQPage JSON-LD. */
const TrackFaqSchema = Schema.Struct({
  answer: Schema.String,
  question: Schema.String,
});

/** Inclusive min-max numeric range across a track's published sets. */
const NumericRangeSchema = Schema.Struct({
  max: Schema.Finite,
  min: Schema.Finite,
});

/** Complete truthful Track Hub overview derived solely from published catalog metadata and sets. */
const TrackGuideSchema = Schema.Struct({
  country: TrackLinkSchema,
  curricula: Schema.Array(TrackLinkSchema),
  description: Schema.optionalKey(Schema.String),
  durationMinutesRange: Schema.NullOr(NumericRangeSchema),
  examName: Schema.String,
  faq: Schema.Array(TrackFaqSchema),
  hasMoreSets: Schema.Boolean,
  questionRange: Schema.NullOr(NumericRangeSchema),
  setCount: Schema.Finite,
  siblings: Schema.Array(TrackSiblingSchema),
  subtests: Schema.Array(TrackSubtestSchema),
});

export type TrackGuide = typeof TrackGuideSchema.Type;

/** Message keys read when assembling the Track Hub FAQ on the server. */
const TrackGuideFaqKeySchema = Schema.Literals([
  "guide-faq-format-answer",
  "guide-faq-format-question",
  "guide-faq-free-answer",
  "guide-faq-free-question",
  "guide-faq-modes-answer",
  "guide-faq-modes-question",
  "guide-faq-subtests-answer",
  "guide-faq-subtests-question",
]);

type TrackGuideFaqKey = typeof TrackGuideFaqKeySchema.Type;

/** One published curriculum option considered for contextual links on a Track Hub. */
const RelatedCurriculumInputSchema = Schema.Struct({
  countryCode: Schema.optionalKey(Schema.String),
  publicPath: Schema.String,
  title: Schema.String,
});

/** One published section row on a set used to project subtest breakdown facts. */
const TrackSetSectionSchema = Schema.Struct({
  description: Schema.optionalKey(Schema.String),
  questionCount: Schema.Finite,
  sectionKey: Schema.String,
  timeLimitSeconds: Schema.Finite,
  title: Schema.String,
  visibility: SectionVisibilitySchema,
});

/** Minimal published set facts read when summarizing a track's sets and subtests. */
const TrackSetSummarySchema = Schema.Struct({
  durationSeconds: Schema.Finite,
  entrySection: TrackSetSectionSchema,
  questionCount: Schema.Finite,
  sections: Schema.Array(TrackSetSectionSchema),
});

/** Published catalog inputs consumed by `buildTryoutTrackGuide`. */
const TrackGuideSourceSchema = Schema.Struct({
  country: Schema.Struct({
    countryCode: Schema.String,
    publicPath: Schema.String,
    title: Schema.String,
  }),
  curricula: Schema.Array(RelatedCurriculumInputSchema),
  exam: Schema.Struct({ title: Schema.String }),
  group: Schema.Struct({ title: Schema.String }),
  hasMoreSets: Schema.Boolean,
  sets: Schema.Array(TrackSetSummarySchema),
  siblings: Schema.Array(TrackSiblingSchema),
  track: Schema.Struct({
    description: Schema.optionalKey(Schema.String),
    publicPath: Schema.String,
    title: Schema.String,
  }),
});

/** Formats a min-max numeric range as one number when uniform, or `min-max` when sets vary. */
export function formatRange(range: typeof NumericRangeSchema.Type) {
  return range.min === range.max
    ? String(range.min)
    : `${range.min}-${range.max}`;
}

/** Formats the number of sets loaded for a track, adding `+` when more pages exist beyond the window. */
export function formatSetCount(count: number, hasMore: boolean) {
  return hasMore ? `${count}+` : String(count);
}

/** Computes the inclusive min and max of a list of numbers, or null when empty. */
function rangeOf(values: readonly number[]) {
  return Option.match(Arr.head(values), {
    onNone: () => null,
    onSome: (first) =>
      Arr.reduce(values, { max: first, min: first }, (bounds, value) => ({
        max: Math.max(bounds.max, value),
        min: Math.min(bounds.min, value),
      })),
  });
}

/**
 * Selects published curricula relevant to a track's country. Prefers curricula whose home country
 * matches `countryCode`, falling back to available published curricula so every track links into
 * Nakafa's real study materials without hardcoding slugs.
 */
export function selectRelatedCurricula(
  curricula: readonly (typeof RelatedCurriculumInputSchema.Type)[],
  countryCode: string
): readonly (typeof TrackLinkSchema.Type)[] {
  const matched = Arr.filter(
    curricula,
    (curriculum) => curriculum.countryCode === countryCode
  );
  const chosen =
    matched.length > 0 ? matched : Arr.take(curricula, MAX_RELATED_CURRICULA);
  return Arr.map(chosen, ({ publicPath, title }) => ({ publicPath, title }));
}

/**
 * Builds the structured Track Hub guide from live signed track metadata, the unfiltered set list,
 * sibling tracks in the same exam group, and published curricula in the active locale.
 */
export function buildTryoutTrackGuide(
  input: typeof TrackGuideSourceSchema.Type,
  translate: (
    key: TrackGuideFaqKey,
    values: Record<string, number | string>
  ) => string
): TrackGuide {
  const examName = `${input.exam.title} ${input.group.title} ${input.track.title}`;
  const setCount = input.sets.length;
  const questionRange = rangeOf(
    Arr.map(input.sets, (set) => set.questionCount)
  );
  const durationMinutesRange = rangeOf(
    Arr.map(input.sets, (set) =>
      Math.round(set.durationSeconds / SECONDS_PER_MINUTE)
    )
  );
  const subtests = Option.match(Arr.head(input.sets), {
    onNone: () => [],
    onSome: (first) =>
      Arr.map(readSetSections(first), (section) => ({
        ...(section.description === undefined
          ? {}
          : { description: section.description }),
        minutes: Math.round(section.timeLimitSeconds / SECONDS_PER_MINUTE),
        questionCount: section.questionCount,
        sectionKey: section.sectionKey,
        title: section.title,
      })),
  });
  const siblings = Arr.filter(
    input.siblings,
    (sibling) => sibling.publicPath !== input.track.publicPath
  );
  const curricula = selectRelatedCurricula(
    input.curricula,
    input.country.countryCode
  );
  const faq =
    questionRange !== null && durationMinutesRange !== null
      ? [
          {
            answer: translate("guide-faq-format-answer", {
              exam: examName,
              minutes: formatRange(durationMinutesRange),
              questions: formatRange(questionRange),
              sets: formatSetCount(setCount, input.hasMoreSets),
            }),
            question: translate("guide-faq-format-question", {
              exam: examName,
            }),
          },
          ...(subtests.length > 1
            ? [
                {
                  answer: translate("guide-faq-subtests-answer", {
                    count: subtests.length,
                    exam: examName,
                    subtests: Arr.join(
                      Arr.map(subtests, (subtest) => subtest.title),
                      ", "
                    ),
                  }),
                  question: translate("guide-faq-subtests-question", {
                    exam: examName,
                  }),
                },
              ]
            : []),
          {
            answer: translate("guide-faq-modes-answer", {
              exam: examName,
            }),
            question: translate("guide-faq-modes-question", {
              exam: examName,
            }),
          },
          {
            answer: translate("guide-faq-free-answer", {
              exam: examName,
            }),
            question: translate("guide-faq-free-question", {
              exam: examName,
            }),
          },
        ]
      : [];

  return {
    country: {
      publicPath: input.country.publicPath,
      title: input.country.title,
    },
    curricula,
    ...(input.track.description === undefined
      ? {}
      : { description: input.track.description }),
    durationMinutesRange,
    examName,
    faq,
    hasMoreSets: input.hasMoreSets,
    questionRange,
    setCount,
    siblings,
    subtests,
  };
}
