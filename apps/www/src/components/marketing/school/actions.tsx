import { buttonVariants } from "@repo/design-system/lib/button";
import { useTranslations } from "use-intl";
import { HeroActions } from "@/components/marketing/shared/hero";
import { PRODUCT_FACTS } from "@/lib/marketing/facts";
import { Link } from "@/lib/routing/link";

/** Shared trial and pricing action links for Nakafa School capability heroes. */
export function SchoolTrialActions({
  page,
}: {
  page: "classroom" | "exams" | "insight" | "parents" | "reports";
}) {
  const t = useTranslations("SchoolPages");

  return (
    <HeroActions>
      <Link className={buttonVariants({ size: "lg" })} to="/$locale/school/new">
        {t(`${page}.primary-cta`, {
          trialDays: PRODUCT_FACTS.school.trialDays,
        })}
      </Link>
      <Link
        className={buttonVariants({ size: "lg", variant: "outline" })}
        to="/$locale/school/pricing"
      >
        {t(`${page}.secondary-cta`)}
      </Link>
    </HeroActions>
  );
}
