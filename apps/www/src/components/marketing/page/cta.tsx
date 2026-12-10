"use client";

import type { MarketingAction } from "@nakafa/aksara-contracts/visual/marketing";
import type { NinaAct } from "@nakafa/aksara-contracts/visual/nina";
import { Nina } from "@repo/design-system/components/ui/nina";
import { MarketingActionLink } from "@/components/marketing/page/action";
import { MarketingSection } from "@/components/marketing/shared/section";

/** Calm mid-page or pre-FAQ call-to-action band authored in Aksara MDX. */
export function MarketingPageCta({
  lead,
  ninaAct,
  primaryAction,
  secondaryAction,
  title,
}: {
  readonly lead: string;
  readonly ninaAct?: NinaAct | undefined;
  readonly primaryAction: MarketingAction;
  readonly secondaryAction?: MarketingAction | undefined;
  readonly title: string;
}) {
  return (
    <MarketingSection id="action" labelledBy="marketing-cta-title">
      <div className="mx-auto grid w-full max-w-3xl justify-items-center gap-6 text-center">
        {ninaAct === undefined ? null : (
          <Nina act={ninaAct} label="" size={180} whole />
        )}
        <h2
          className="text-3xl tracking-tight text-balance sm:text-4xl"
          id="marketing-cta-title"
        >
          {title}
        </h2>
        <p className="text-muted-foreground max-w-xl text-lg text-pretty">
          {lead}
        </p>
        <div className="flex flex-wrap items-center justify-center gap-3">
          <MarketingActionLink
            anchor={primaryAction.anchor}
            emphasis="primary"
            target={primaryAction.target}
          >
            {primaryAction.label}
          </MarketingActionLink>
          {secondaryAction === undefined ? null : (
            <MarketingActionLink
              anchor={secondaryAction.anchor}
              emphasis="secondary"
              target={secondaryAction.target}
            >
              {secondaryAction.label}
            </MarketingActionLink>
          )}
        </div>
      </div>
    </MarketingSection>
  );
}
