import { Menu02Icon } from "@hugeicons/core-free-icons";
import { ButtonGroup } from "@repo/design-system/components/ui/button-group";
import type { ReactNode } from "react";
import { useTranslations } from "use-intl";
import { BreadcrumbHeaderPath } from "@/components/shared/breadcrumb/header";
import { PageActions, PageHeader } from "@/components/shared/page/header";
import { PanelSheetTrigger } from "@/components/sidebar/sheet";
import { LANDING_TARGET, QURAN_TARGET } from "@/lib/routing/target";

/**
 * A surah's header, as every page's: its path, Home, the Quran and the surah, then
 * its search and its actions at the end. The surah's names and the meaning of its
 * name are its title for assistive technology, and the verses stand under it with
 * no title block. On a phone the path folds as every path does, and the surah's
 * name stays.
 */
export function QuranSurahHeader({
  actions,
  arabic,
  meaning,
  meaningLanguage,
  quranLabel,
  search,
  title,
}: {
  actions: ReactNode;
  arabic: string;
  meaning: string;
  /** BCP 47 language of the meaning when it differs from the page. */
  meaningLanguage?: string;
  quranLabel: string;
  /** The page's search, which finds another surah. */
  search: ReactNode;
  title: string;
}) {
  const tCommon = useTranslations("Common");
  return (
    <PageHeader>
      <h1 className="sr-only">
        {title}{" "}
        <span dir="rtl" lang="ar">
          {arabic}
        </span>{" "}
        <span data-slot="surah-meaning" lang={meaningLanguage}>
          {meaning}
        </span>
      </h1>
      <BreadcrumbHeaderPath
        home={LANDING_TARGET}
        homeLabel={tCommon("home")}
        items={[{ label: quranLabel, target: QURAN_TARGET }, { label: title }]}
      />
      <PageActions>
        {search}
        {/* The page's actions and its outline, which leaves from the xl width for the sidebar, are one group, so the
            header holds two pills: the search and this group. */}
        <ButtonGroup aria-label={tCommon("content-actions")}>
          {actions}
          <PanelSheetTrigger
            icon={Menu02Icon}
            label={tCommon("on-this-page")}
          />
        </ButtonGroup>
      </PageActions>
    </PageHeader>
  );
}
