import {
  GithubIcon,
  Linkedin02Icon,
  NewTwitterIcon,
} from "@hugeicons/core-free-icons";
import type { Contributor } from "@repo/contents/contributor";
import { HugeIcons } from "@repo/design-system/components/ui/huge-icons";
import {
  Item,
  ItemActions,
  ItemContent,
  ItemDescription,
  ItemGroup,
  ItemMedia,
  ItemTitle,
} from "@repo/design-system/components/ui/item";
import { PersonAvatar } from "@repo/design-system/components/ui/person";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@repo/design-system/components/ui/tooltip";
import { buttonVariants } from "@repo/design-system/lib/button";
import { cast, forSeed } from "@repo/mascot/seed";
import { toPersonAnchorId } from "@repo/seo/jsonld/person";
import { Array as Arr, Option } from "effect";
import { useLocale, useTranslations } from "use-intl";

/** The kinds of contributor, in the order the page lists them. */
const KINDS = ["official", "former-official", "community"] as const;

/** The seed of the one cast that the page draws every contributor's animal from. */
const PEOPLE_SEED = "contributors";

/**
 * The contributors with their animals, taken in order from one cast, so no two
 * of them share an animal. Past the last animal of the cast no unique animal is
 * left, and a contributor there takes the animal of their own name and username.
 */
function readPeople(contributors: readonly Contributor[]) {
  const animals = cast(PEOPLE_SEED, contributors.length);
  return Arr.map(contributors, (contributor, place) => ({
    contributor,
    mascot: Option.getOrElse(Arr.get(animals, place), () =>
      forSeed(`${contributor.name} - ${contributor.username}`)
    ),
  }));
}

/** One contributor with the animal the page draws for them. */
type Person = ReturnType<typeof readPeople>[number];

/**
 * Every contributor as text a reader and a search engine read alike: under the
 * name of their kind, each with their animal, their credentials, a few words
 * about them and their profiles elsewhere. Each row is the `#person-<slug>`
 * anchor that a lesson's byline links to.
 */
export function ContributorPeople({
  contributors,
}: {
  contributors: readonly Contributor[];
}) {
  const t = useTranslations("Common");
  const people = readPeople(contributors);
  return (
    <div className="flex flex-col gap-8" data-slot="contributor-people">
      {Arr.map(KINDS, (kind) => {
        const members = Arr.filter(
          people,
          ({ contributor }) => contributor.type === kind
        );
        return Arr.isReadonlyArrayEmpty(members) ? null : (
          <section className="flex flex-col gap-3" key={kind}>
            <h2 className="text-lg font-medium tracking-tight">{t(kind)}</h2>
            <ItemGroup className="gap-0 divide-y rounded-xl border">
              {Arr.map(members, (person) => (
                <PersonRow key={person.contributor.username} person={person} />
              ))}
            </ItemGroup>
          </section>
        );
      })}
    </div>
  );
}

/** One contributor's row: their animal, name, credentials, words about them and profiles. */
function PersonRow({ person }: { person: Person }) {
  const locale = useLocale();
  const { contributor, mascot } = person;
  return (
    <Item
      className="scroll-mt-28 rounded-none"
      id={Option.getOrUndefined(toPersonAnchorId(contributor.name))}
      render={<li />}
    >
      <ItemMedia>
        <PersonAvatar className="size-10" mascot={mascot} />
      </ItemMedia>
      <ItemContent>
        <ItemTitle>
          <h3>{contributor.name}</h3>
        </ItemTitle>
        {contributor.credentials === undefined ? null : (
          <ItemDescription>
            {Arr.join(contributor.credentials, " · ")}
          </ItemDescription>
        )}
        {contributor.bio === undefined ? null : (
          <p className="text-sm text-pretty">{contributor.bio[locale]}</p>
        )}
      </ItemContent>
      {contributor.social === undefined ? null : (
        <ItemActions>
          <ContributorLinks social={contributor.social} />
        </ItemActions>
      )}
    </Item>
  );
}

/** A contributor's profiles elsewhere, each opening in a new tab. */
function ContributorLinks({
  social,
}: {
  social: NonNullable<Contributor["social"]>;
}) {
  return (
    <>
      {social.twitter && (
        <Tooltip>
          <TooltipTrigger
            render={
              <a
                aria-label="Twitter"
                className={buttonVariants({ size: "icon", variant: "outline" })}
                href={social.twitter}
                rel="noopener noreferrer"
                target="_blank"
              >
                <HugeIcons icon={NewTwitterIcon} />
              </a>
            }
          />
          <TooltipContent>Twitter</TooltipContent>
        </Tooltip>
      )}
      {social.github && (
        <Tooltip>
          <TooltipTrigger
            render={
              <a
                aria-label="GitHub"
                className={buttonVariants({ size: "icon", variant: "outline" })}
                href={social.github}
                rel="noopener noreferrer"
                target="_blank"
              >
                <HugeIcons icon={GithubIcon} />
              </a>
            }
          />
          <TooltipContent>GitHub</TooltipContent>
        </Tooltip>
      )}
      {social.linkedin && (
        <Tooltip>
          <TooltipTrigger
            render={
              <a
                aria-label="LinkedIn"
                className={buttonVariants({ size: "icon", variant: "outline" })}
                href={social.linkedin}
                rel="noopener noreferrer"
                target="_blank"
              >
                <HugeIcons icon={Linkedin02Icon} />
              </a>
            }
          />
          <TooltipContent>LinkedIn</TooltipContent>
        </Tooltip>
      )}
    </>
  );
}
