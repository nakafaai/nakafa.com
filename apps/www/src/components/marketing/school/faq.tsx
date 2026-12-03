import type { ReactNode } from "react";
import { useTranslations } from "use-intl";
import { MarketingFaq } from "@/components/marketing/shared/faq";

/** The questions of a School page under the School's own title. The page gives the list. */
export function SchoolFaq({ children }: { children: ReactNode }) {
  const t = useTranslations("SchoolSite");

  return (
    <MarketingFaq title={t("faq-title")} titleId="school-faq-title">
      {children}
    </MarketingFaq>
  );
}
