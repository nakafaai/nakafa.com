import { Calendar03Icon, PencilEdit02Icon } from "@hugeicons/core-free-icons";
import type { IconSvgElement } from "@hugeicons/react";
import type { PublicationDates } from "@nakafa/aksara-contracts/date";
import { AvatarGroup } from "@repo/design-system/components/ui/avatar";
import { HugeIcons } from "@repo/design-system/components/ui/huge-icons";
import { PersonAvatar } from "@repo/design-system/components/ui/person";
import { forSeed } from "@repo/mascot/seed";
import { toPersonAnchorId } from "@repo/seo/jsonld/person";
import { Array as Arr, DateTime, HashMap, Option } from "effect";
import { useFormatter, useTranslations } from "use-intl";
import { contributors } from "@/lib/data/contributor";
import { TargetLink } from "@/lib/routing/link";
import { CONTRIBUTOR_TARGET } from "@/lib/routing/target";

/** Deterministic `#person-<slug>` anchors for verified contributors listed on `/contributor`. */
const CONTRIBUTOR_ANCHORS = HashMap.fromIterable(
  Arr.getSomes(
    Arr.map(contributors, (contributor) =>
      Option.map(
        toPersonAnchorId(contributor.name),
        (anchor) => [contributor.name, anchor] as const
      )
    )
  )
);

/**
 * Says who wrote a lesson or an article, who checked it and when, under its
 * title, so a reader and a search engine read the same names and dates as the
 * structured data. The authors stand on the left, each with their animal, the
 * reviewers of its subject after them, and the dates on the right. On a narrow
 * screen the dates take a row of their own.
 */
export function ContentByline({
  authors,
  dateModified,
  datePublished,
  reviewers = [],
}: PublicationDates & {
  authors: readonly { readonly name: string }[];
  /** The contributors who check this subject's lessons, from `readLessonReviewers`. */
  reviewers?: readonly { readonly name: string }[];
}) {
  const tCommon = useTranslations("Common");

  return (
    <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3 text-sm">
      <div className="flex min-w-0 items-center gap-2">
        <AvatarGroup>
          {Arr.map(authors, ({ name }) => (
            <PersonAvatar key={name} mascot={forSeed(name)} size="sm" />
          ))}
        </AvatarGroup>
        <p className="min-w-0 font-medium text-pretty">
          {Arr.map(authors, ({ name }, index) => (
            <BylineAuthor first={index === 0} key={name} name={name} />
          ))}
          {Arr.isReadonlyArrayNonEmpty(reviewers) ? (
            <span className="text-muted-foreground font-normal">
              {` · ${tCommon("reviewed-by")} `}
              {Arr.map(reviewers, ({ name }, index) => (
                <BylineAuthor first={index === 0} key={name} name={name} />
              ))}
            </span>
          ) : null}
        </p>
      </div>
      <dl className="text-muted-foreground flex flex-wrap items-center gap-x-4 gap-y-1">
        <ContentDate
          date={datePublished}
          icon={Calendar03Icon}
          label={tCommon("published")}
        />
        {dateModified && dateModified !== datePublished ? (
          <ContentDate
            date={dateModified}
            icon={PencilEdit02Icon}
            label={tCommon("updated")}
          />
        ) : null}
      </dl>
    </div>
  );
}

/**
 * One author name inside the byline. Verified contributors link directly to
 * their `#person-<slug>` anchor on the contributors page; any other name stays
 * plain text so no dead anchor is emitted.
 */
function BylineAuthor({
  first,
  name,
}: {
  readonly first: boolean;
  readonly name: string;
}) {
  const anchor = HashMap.get(CONTRIBUTOR_ANCHORS, name);
  return (
    <>
      {first ? null : ", "}
      {Option.match(anchor, {
        onNone: () => name,
        onSome: (hash) => (
          <TargetLink
            className="underline-offset-4 hover:underline"
            hash={hash}
            target={CONTRIBUTOR_TARGET}
          >
            {name}
          </TargetLink>
        ),
      })}
    </>
  );
}

/**
 * One date of a byline. The icon shows which date it is, and the label names it
 * for a screen reader and, as the title, for a pointer resting on it.
 */
function ContentDate({
  date,
  icon,
  label,
}: {
  date: string;
  icon: IconSvgElement;
  label: string;
}) {
  const formatter = useFormatter();
  return (
    <div className="flex items-center gap-1.5" title={label}>
      <dt className="sr-only">{label}</dt>
      <HugeIcons aria-hidden="true" icon={icon} />
      <dd>
        <time className="tabular-nums" dateTime={date}>
          {formatter.dateTime(
            DateTime.toDateUtc(DateTime.makeUnsafe(`${date}T00:00:00.000Z`)),
            "calendar"
          )}
        </time>
      </dd>
    </div>
  );
}
