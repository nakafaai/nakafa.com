"use client";

import { Curricula } from "@/components/marketing/about/curricula";
import { CurriculumList } from "@/components/marketing/about/curricula/list";
import { useMarketingCurricula } from "@/components/marketing/page/curricula";

/** Renders the live curricula showcase from the marketing page's curricula context. */
export function MarketingCurriculaShowcase() {
  const curricula = useMarketingCurricula();
  return (
    <Curricula>
      <CurriculumList curricula={curricula} />
    </Curricula>
  );
}
