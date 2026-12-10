"use client";

import type { ComparisonRow } from "@nakafa/aksara-contracts/visual/marketing";
import { Badge } from "@repo/design-system/components/ui/badge";
import { Card } from "@repo/design-system/components/ui/card";
import { Array as Arr } from "effect";

/**
 * Side-by-side comparison table authored in Aksara MDX. Draws a 5-track
 * semantic Card grid on desktop and stacked labeled rows on mobile, followed
 * by a transparent methodology note.
 */
export function ComparisonTable({
  competitorLabel,
  dimensionLabel,
  methodologyNote,
  nakafaLabel,
  rows,
}: {
  readonly competitorLabel: string;
  readonly dimensionLabel: string;
  readonly methodologyNote: string;
  readonly nakafaLabel: string;
  readonly rows: readonly ComparisonRow[];
}) {
  return (
    <div className="grid w-full gap-4">
      <Card className="min-w-0 gap-0 py-0">
        <div className="bg-muted/40 border-border hidden border-b px-6 py-4 md:grid md:grid-cols-5 md:items-center md:gap-6">
          <p className="text-muted-foreground text-xs font-medium md:col-span-1">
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
              key={row.dimension}
            >
              <div className="min-w-0 md:col-span-1">
                <p className="text-foreground text-sm font-medium md:pt-0.5">
                  {row.dimension}
                </p>
              </div>

              <div className="bg-muted/40 grid min-w-0 gap-1.5 rounded-lg p-3.5 md:col-span-2 md:bg-transparent md:p-0">
                <p className="text-primary text-xs font-medium md:hidden">
                  {nakafaLabel}
                </p>
                <p className="text-foreground text-sm leading-relaxed text-pretty">
                  {row.nakafa}
                </p>
              </div>

              <div className="bg-muted/40 grid min-w-0 gap-1.5 rounded-lg p-3.5 md:col-span-2 md:bg-transparent md:p-0">
                <p className="text-muted-foreground text-xs font-medium md:hidden">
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
  );
}
