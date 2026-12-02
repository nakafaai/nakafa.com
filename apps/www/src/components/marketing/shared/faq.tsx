import type { ReactNode } from "react";
import { MarketingSection } from "@/components/marketing/shared/section";

/**
 * Shared FAQ section band for marketing, feature, and comparison pages.
 * Keeps the heading anchor and reading width aligned with `makeFaqPageNode`
 * structured data while the caller composes `FaqAccordion` as children.
 */
export function MarketingFaq({
  children,
  title,
  titleId = "marketing-faq-title",
}: {
  children: ReactNode;
  title: string;
  titleId?: string;
}) {
  return (
    <MarketingSection id="faq" labelledBy={titleId}>
      <div className="mx-auto grid w-full max-w-2xl gap-10">
        <h2
          className="text-center text-3xl tracking-tight text-balance sm:text-4xl"
          id={titleId}
        >
          {title}
        </h2>
        {children}
      </div>
    </MarketingSection>
  );
}
