import type { PageAudience } from "@nakafa/aksara-contracts/projection/page";
import { homeSections } from "@/components/marketing/about/later";
import { schoolSections } from "@/components/marketing/school/later";
import { openLaterCode } from "@/components/marketing/shared/code";

/** Opens the closing band code for one Aksara-authored marketing page audience. */
export function openMarketingClosing(audience: PageAudience) {
  return openLaterCode(
    audience === "school" ? schoolSections.closing : homeSections.closing
  );
}
