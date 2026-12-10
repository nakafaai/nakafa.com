"use client";

import { Tick02Icon } from "@hugeicons/core-free-icons";
import { Card } from "@repo/design-system/components/ui/card";
import { HugeIcons } from "@repo/design-system/components/ui/huge-icons";
import { Array as Arr } from "effect";

/**
 * Balanced two-column fit verdict comparing when Nakafa fits best alongside
 * an honest guide to when the compared platform fits better.
 */
export function FitVerdict({
  competitorPoints,
  competitorSummary,
  competitorTitle,
  nakafaPoints,
  nakafaSummary,
  nakafaTitle,
}: {
  readonly competitorPoints: readonly string[];
  readonly competitorSummary: string;
  readonly competitorTitle: string;
  readonly nakafaPoints: readonly string[];
  readonly nakafaSummary: string;
  readonly nakafaTitle: string;
}) {
  return (
    <div className="grid w-full gap-4 md:grid-cols-2">
      <Card className="min-w-0">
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
              <li className="flex items-start gap-2.5" key={point}>
                <HugeIcons
                  aria-hidden="true"
                  className="text-primary mt-0.5 shrink-0"
                  icon={Tick02Icon}
                />
                <span className="text-pretty">{point}</span>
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
              <li className="flex items-start gap-2.5" key={point}>
                <HugeIcons
                  aria-hidden="true"
                  className="text-muted-foreground mt-0.5 shrink-0"
                  icon={Tick02Icon}
                />
                <span className="text-muted-foreground text-pretty">
                  {point}
                </span>
              </li>
            ))}
          </ul>
        </div>
      </Card>
    </div>
  );
}
