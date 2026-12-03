import { Tick02Icon } from "@hugeicons/core-free-icons";
import { Badge } from "@repo/design-system/components/ui/badge";
import { Card } from "@repo/design-system/components/ui/card";
import { HugeIcons } from "@repo/design-system/components/ui/huge-icons";
import { Array as Arr, Schema } from "effect";
import { MarketingSection } from "@/components/marketing/shared/section";

const CompareMatrixRowSchema = Schema.Struct({
  competitor: Schema.String,
  dimension: Schema.String,
  key: Schema.String,
  nakafa: Schema.String,
});

/** One factual row in a side-by-side comparison matrix. */
export type CompareMatrixRow = typeof CompareMatrixRowSchema.Type;

const CompareFitPointSchema = Schema.Struct({
  key: Schema.String,
  text: Schema.String,
});

/** One concise bullet inside an honest fit verdict card. */
export type CompareFitPoint = typeof CompareFitPointSchema.Type;

/**
 * Responsive CSS-grid comparison matrix for Nakafa vs competitor pages.
 * Renders a 5-track editorial grid on desktop (dimension, Nakafa, competitor)
 * and stacked labeled blocks on mobile, followed by a transparent methodology note.
 */
export function CompareMatrix({
  competitorLabel,
  dimensionLabel,
  methodologyNote,
  nakafaLabel,
  rows,
  subtitle,
  title,
  titleId = "compare-matrix-title",
}: {
  competitorLabel: string;
  dimensionLabel: string;
  methodologyNote: string;
  nakafaLabel: string;
  rows: readonly CompareMatrixRow[];
  subtitle: string;
  title: string;
  titleId?: string;
}) {
  return (
    <MarketingSection id="comparison" labelledBy={titleId}>
      <div className="mx-auto grid w-full max-w-6xl gap-8">
        <div className="grid max-w-2xl gap-3">
          <h2
            className="text-3xl tracking-tight text-balance sm:text-4xl"
            id={titleId}
          >
            {title}
          </h2>
          <p className="text-muted-foreground text-lg text-pretty">
            {subtitle}
          </p>
        </div>

        <Card className="min-w-0 gap-0 py-0">
          <div className="bg-muted/40 border-border hidden border-b px-6 py-4 md:grid md:grid-cols-5 md:items-center md:gap-6">
            <p className="text-muted-foreground font-mono text-xs font-medium tracking-wider uppercase md:col-span-1">
              {dimensionLabel}
            </p>
            <div className="flex items-center md:col-span-2">
              <Badge variant="default-subtle">{nakafaLabel}</Badge>
            </div>
            <p className="text-muted-foreground text-sm font-medium md:col-span-2">
              {competitorLabel}
            </p>
          </div>

          <div className="divide-border divide-y">
            {Arr.map(rows, (row) => (
              <div
                className="grid gap-4 px-6 py-5 md:grid-cols-5 md:items-start md:gap-6"
                key={row.key}
              >
                <div className="min-w-0 md:col-span-1">
                  <p className="text-foreground font-mono text-xs font-medium tracking-wider uppercase md:pt-0.5">
                    {row.dimension}
                  </p>
                </div>

                <div className="bg-primary/5 ring-primary/15 grid min-w-0 gap-1.5 rounded-lg p-3.5 ring-1 md:col-span-2 md:bg-transparent md:p-0 md:ring-0">
                  <p className="text-primary font-mono text-xs font-medium tracking-wider uppercase md:hidden">
                    {nakafaLabel}
                  </p>
                  <p className="text-foreground text-sm leading-relaxed text-pretty">
                    {row.nakafa}
                  </p>
                </div>

                <div className="bg-muted/40 grid min-w-0 gap-1.5 rounded-lg p-3.5 md:col-span-2 md:bg-transparent md:p-0">
                  <p className="text-muted-foreground font-mono text-xs font-medium tracking-wider uppercase md:hidden">
                    {competitorLabel}
                  </p>
                  <p className="text-muted-foreground text-sm leading-relaxed text-pretty">
                    {row.competitor}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </Card>

        <p className="text-muted-foreground max-w-3xl text-xs leading-relaxed text-pretty">
          {methodologyNote}
        </p>
      </div>
    </MarketingSection>
  );
}

/**
 * Balanced two-column verdict highlighting both when Nakafa fits better
 * and an honest guide to when the compared platform fits better.
 */
export function CompareVerdict({
  competitorPoints,
  competitorSummary,
  competitorTitle,
  eyebrow,
  nakafaPoints,
  nakafaSummary,
  nakafaTitle,
  title,
  titleId = "compare-verdict-title",
}: {
  competitorPoints: readonly CompareFitPoint[];
  competitorSummary: string;
  competitorTitle: string;
  eyebrow: string;
  nakafaPoints: readonly CompareFitPoint[];
  nakafaSummary: string;
  nakafaTitle: string;
  title: string;
  titleId?: string;
}) {
  return (
    <MarketingSection id="verdict" labelledBy={titleId}>
      <div className="mx-auto grid w-full max-w-6xl gap-10">
        <div className="grid max-w-2xl gap-3">
          <p className="text-muted-foreground font-mono text-xs tracking-wider uppercase">
            {eyebrow}
          </p>
          <h2
            className="text-3xl tracking-tight text-balance sm:text-4xl"
            id={titleId}
          >
            {title}
          </h2>
        </div>

        <div className="grid w-full gap-4 md:grid-cols-2">
          <Card className="bg-primary/5 ring-primary/20 min-w-0">
            <div className="grid gap-4 px-(--card-spacing)">
              <div className="grid gap-2">
                <h3 className="text-xl font-medium tracking-tight text-balance">
                  {nakafaTitle}
                </h3>
                <p className="text-muted-foreground text-sm leading-relaxed text-pretty">
                  {nakafaSummary}
                </p>
              </div>
              <ul className="grid gap-2.5 text-sm leading-relaxed">
                {Arr.map(nakafaPoints, (point) => (
                  <li className="flex items-start gap-2.5" key={point.key}>
                    <HugeIcons
                      aria-hidden="true"
                      className="text-primary mt-0.5 shrink-0"
                      icon={Tick02Icon}
                    />
                    <span className="text-pretty">{point.text}</span>
                  </li>
                ))}
              </ul>
            </div>
          </Card>

          <Card className="min-w-0">
            <div className="grid gap-4 px-(--card-spacing)">
              <div className="grid gap-2">
                <h3 className="text-xl font-medium tracking-tight text-balance">
                  {competitorTitle}
                </h3>
                <p className="text-muted-foreground text-sm leading-relaxed text-pretty">
                  {competitorSummary}
                </p>
              </div>
              <ul className="grid gap-2.5 text-sm leading-relaxed">
                {Arr.map(competitorPoints, (point) => (
                  <li className="flex items-start gap-2.5" key={point.key}>
                    <HugeIcons
                      aria-hidden="true"
                      className="text-muted-foreground mt-0.5 shrink-0"
                      icon={Tick02Icon}
                    />
                    <span className="text-muted-foreground text-pretty">
                      {point.text}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          </Card>
        </div>
      </div>
    </MarketingSection>
  );
}
