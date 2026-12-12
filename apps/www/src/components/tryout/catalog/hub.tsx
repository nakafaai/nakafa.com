import type { Ref } from "@confect/core";
import type tryouts from "@repo/backend/confect/_generated/refs/tryouts";
import { SPARE_ICONS } from "@repo/contents/curriculum/spare";
import { getTileLooks } from "@repo/design-system/lib/look";
import { Array as Arr, Schema, Tuple } from "effect";
import { useTranslations } from "use-intl";
import {
  CatalogCard,
  CatalogCardVisual,
  CatalogGrid,
} from "@/components/shared/catalog/card";
import { CatalogActionLabelContext } from "@/components/shared/catalog/label";
import { TryoutPageLink } from "@/components/tryout/route/link";
import { CardArtworkSchema } from "@/lib/tryout/artwork";

type HubPage = Ref.Returns<typeof tryouts.queries.catalog.getHubPage>;
/** A country card's image: only the country's own card artwork. */
const HubCountryCardImageSchema = Schema.Struct({
  imageSrc: Schema.optionalKey(CardArtworkSchema),
});

type HubCountryCard = HubPage["countries"][number] &
  typeof HubCountryCardImageSchema.Type;

/**
 * Renders the try-out hub: one card for each published country, in catalog
 * order, each with the country's own design and opening that country's page.
 * A country that has no design yet draws a tile from the spare icons, since no
 * country owns an icon of its own.
 */
export function TryoutHubPageClient({
  countries,
}: {
  readonly countries: readonly HubCountryCard[];
}) {
  const tCommon = useTranslations("Common");
  const visuals = getTileLooks(
    Arr.map(
      countries,
      (country) =>
        country.imageSrc ?? Tuple.make(SPARE_ICONS, country.countryKey)
    )
  );

  return (
    <CatalogActionLabelContext value={tCommon("view-options")}>
      <CatalogGrid>
        {Arr.map(Arr.zip(countries, visuals), ([country, visual], index) => (
          <CatalogCard
            action={(anchor) => (
              <TryoutPageLink {...anchor} publicPath={country.publicPath} />
            )}
            key={country.countryKey}
            title={country.title}
          >
            <CatalogCardVisual preload={index === 0} visual={visual} />
          </CatalogCard>
        ))}
      </CatalogGrid>
    </CatalogActionLabelContext>
  );
}
