import {
  publicTryoutCountryExamValidator,
  publicTryoutCountryValidator,
} from "@repo/backend/confect/tryouts/queries/model";
import { Array as Arr, Schema } from "effect";
import { CountryFlagIcon } from "@/components/shared/flag";
import { TryoutCountryPageClient } from "@/components/tryout/catalog/country";
import { TryoutPageLink } from "@/components/tryout/route/link";
import { CardArtworkSchema } from "@/lib/tryout/artwork";

const HubExamSchema = Schema.Struct({
  ...publicTryoutCountryExamValidator.fields,
  imageSrc: Schema.optionalKey(CardArtworkSchema),
});

const HubCountrySchema = Schema.Struct({
  country: publicTryoutCountryValidator,
  exams: Schema.Array(HubExamSchema),
});

/**
 * Renders the top-level try-out catalog hub: each published country with its exam cards.
 */
export function TryoutHubPageClient({
  countries,
}: {
  readonly countries: readonly (typeof HubCountrySchema.Type)[];
}) {
  return (
    <div className="flex flex-col gap-10">
      {Arr.map(countries, (entry) => {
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
          </section>
        );
      })}
    </div>
  );
}
