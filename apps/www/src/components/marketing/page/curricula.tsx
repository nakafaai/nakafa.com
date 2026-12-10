"use client";

import type { ReactNode } from "react";
import { createContext, use } from "react";
import type { readRuntimeCurriculumOptions } from "@/lib/curriculum/model";

/** One published curriculum link rendered inside a marketing curricula showcase. */
type MarketingCurriculumItem = Pick<
  ReturnType<typeof readRuntimeCurriculumOptions>[number],
  "countryCode" | "programKey" | "publicPath" | "title"
>;

const MarketingCurriculaContext = createContext<
  readonly MarketingCurriculumItem[]
>([]);

/**
 * Provides the locale's published curriculum catalog to Aksara-authored
 * marketing pages that embed the live `curricula` product showcase.
 */
export function MarketingCurriculaProvider({
  children,
  curricula,
}: {
  readonly children: ReactNode;
  readonly curricula: readonly MarketingCurriculumItem[];
}) {
  return (
    <MarketingCurriculaContext value={curricula}>
      {children}
    </MarketingCurriculaContext>
  );
}

/** Reads the locale's published curriculum links for the live curricula showcase. */
export function useMarketingCurricula() {
  return use(MarketingCurriculaContext);
}
