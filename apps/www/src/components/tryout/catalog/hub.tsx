import {
  publicTryoutCountryExamValidator,
  publicTryoutCountryValidator,
  publicTryoutTrackValidator,
} from "@repo/backend/confect/tryouts/queries/model";
import { buttonVariants } from "@repo/design-system/lib/button";
import { Array as Arr, Schema } from "effect";
import { useTranslations } from "use-intl";
import { CountryFlagIcon } from "@/components/shared/flag";
import { TryoutCountryPageClient } from "@/components/tryout/catalog/country";
import { TryoutPageLink } from "@/components/tryout/route/link";
import { CardArtworkSchema } from "@/lib/tryout/artwork";

const HubExamSchema = Schema.Struct({
  ...publicTryoutCountryExamValidator.fields,
  imageSrc: Schema.optionalKey(CardArtworkSchema),
  tracks: Schema.Array(publicTryoutTrackValidator),
});

const HubCountrySchema = Schema.Struct({
  country: publicTryoutCountryValidator,
  exams: Schema.Array(HubExamSchema),
});

/**
 * Renders the top-level try-out catalog hub: each published country with its exam cards
 * and direct links to every track of multi-track exams.
 */
export function TryoutHubPageClient({
  countries,
}: {
  readonly countries: readonly (typeof HubCountrySchema.Type)[];
}) {
  const t = useTranslations("Tryouts");
  return (
    <div className="flex flex-col gap-10">
      {Arr.map(countries, (entry) => {
        const tracks = Arr.flatMap(entry.exams, (exam) => exam.tracks);
        const headingId = `tryout-country-${entry.country.countryKey}`;
        return (
          <section
            aria-labelledby={headingId}
            className="flex flex-col gap-4"
            key={entry.country.countryKey}
          >
            <div className="flex items-center gap-2">
              <CountryFlagIcon countryCode={entry.country.countryCode} />
              <h2
                className="text-base font-medium tracking-tight"
                id={headingId}
              >
                <TryoutPageLink
                  className="underline-offset-4 hover:underline"
                  publicPath={entry.country.publicPath}
                >
                  {entry.country.title}
                </TryoutPageLink>
              </h2>
            </div>
            <TryoutCountryPageClient page={{ exams: entry.exams }} />
            {tracks.length > 0 ? (
              <ul
                aria-label={t("hub-tracks-label")}
                className="flex flex-wrap gap-2"
              >
                {Arr.map(tracks, (track) => (
                  <li key={track.publicPath}>
                    <TryoutPageLink
                      className={buttonVariants({
                        size: "sm",
                        variant: "outline",
                      })}
                      publicPath={track.publicPath}
                    >
                      {track.title}
                    </TryoutPageLink>
                  </li>
                ))}
              </ul>
            ) : null}
          </section>
        );
      })}
    </div>
  );
}
