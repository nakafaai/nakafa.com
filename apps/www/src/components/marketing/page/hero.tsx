"use client";

import type {
  PageAction,
  PageAudience,
} from "@nakafa/aksara-contracts/projection/page";
import { Nina } from "@repo/design-system/components/ui/nina";
import { MarketingActionLink } from "@/components/marketing/page/action";
import {
  HeroActions,
  HeroCopy,
  HeroLead,
  HeroTitle,
  MarketingHero,
} from "@/components/marketing/shared/hero";

/**
 * The hero of an Aksara-authored marketing page, drawn from its metadata with
 * the same shared hero parts as Nakafa's home and School pages: the page title,
 * its description as the lead, its one action, and the audience's Nina below.
 */
export function MarketingPageHero({
  action,
  audience,
  lead,
  title,
}: {
  readonly action: PageAction;
  readonly audience: PageAudience;
  readonly lead: string;
  readonly title: string;
}) {
  return (
    <MarketingHero>
      <HeroCopy>
        <HeroTitle>{title}</HeroTitle>
        <HeroLead>{lead}</HeroLead>
        <HeroActions>
          <MarketingActionLink target={action.target}>
            {action.label}
          </MarketingActionLink>
        </HeroActions>
      </HeroCopy>
      <div className="mt-6">
        <Nina
          act={audience === "school" ? "teaching" : "answering"}
          label=""
          size={240}
          whole
        />
      </div>
    </MarketingHero>
  );
}
