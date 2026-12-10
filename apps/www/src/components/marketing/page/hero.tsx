"use client";

import type { MarketingAction } from "@nakafa/aksara-contracts/visual/marketing";
import type { NinaAct } from "@nakafa/aksara-contracts/visual/nina";
import { Nina } from "@repo/design-system/components/ui/nina";
import type { ReactNode } from "react";
import { MarketingActionLink } from "@/components/marketing/page/action";

/**
 * Centered hero band rendered from Aksara MDX on marketing and comparison
 * pages, matching Nakafa's home and School heroes: one balanced headline, one
 * calm lead, typed locale-aware actions, and Nina whole below.
 */
export function MarketingPageHero({
  lead,
  ninaAct,
  primaryAction,
  secondaryAction,
  title,
}: {
  readonly lead: string;
  readonly ninaAct: NinaAct;
  readonly primaryAction: MarketingAction;
  readonly secondaryAction?: MarketingAction | undefined;
  readonly title: ReactNode;
}) {
  return (
    <section
      className="relative isolate flex min-h-(--marketing-screen) scroll-mt-28 items-center overflow-hidden"
      id="hero"
    >
      <div className="relative mx-auto grid w-full max-w-3xl justify-items-center gap-6 px-6 pt-28 pb-16 text-center md:pt-24">
        <h1 className="text-[2.5rem] leading-[1.05] tracking-tight text-balance md:text-[3rem] lg:text-[4rem]">
          {title}
        </h1>
        <p className="text-muted-foreground max-w-xl text-lg text-pretty md:text-xl">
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
        <div className="mt-6">
          <Nina act={ninaAct} label="" size={240} whole />
        </div>
      </div>
    </section>
  );
}
