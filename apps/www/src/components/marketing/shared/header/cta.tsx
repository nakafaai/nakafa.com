import { captureFunnelEvent } from "@repo/analytics/posthog/capture";
import { buttonVariants } from "@repo/design-system/lib/button";
import { useLocale, useTranslations } from "use-intl";
import { Link } from "@/lib/routing/link";
import { EXACT_ACTIVE_OPTIONS } from "@/lib/routing/tree";

/**
 * The name of the header, written as text: the identity's Header card keeps the
 * letter logo out of the header. A visitor's name opens the locale's home, and a
 * learner's opens their home. Both are rendered, and the signed-in hint of the
 * root picks the one that shows, so the first paint needs no account state.
 */
export function LogoCta() {
  return (
    <>
      <span className="contents" data-account="visitor">
        <Link
          activeOptions={EXACT_ACTIVE_OPTIONS}
          className="font-medium"
          to="/$locale"
        >
          Nakafa
        </Link>
      </span>
      <span className="contents" data-account="member">
        <Link
          activeOptions={EXACT_ACTIVE_OPTIONS}
          className="font-medium"
          to="/$locale/home"
        >
          Nakafa
        </Link>
      </span>
    </>
  );
}

/**
 * The header's call to action: a visitor signs up, and a learner opens home. The
 * signed-in hint of the root picks the one that shows, as `LogoCta` does.
 */
export function HeaderCta() {
  const t = useTranslations("Marketing");
  const locale = useLocale();
  const trackClick = () => {
    captureFunnelEvent({
      name: "marketing cta clicked",
      properties: { cta: "try-nakafa", locale, surface: "header" },
    });
  };

  return (
    <>
      <span className="contents" data-account="visitor">
        <Link
          activeOptions={EXACT_ACTIVE_OPTIONS}
          className={buttonVariants({ variant: "secondary" })}
          onClick={trackClick}
          to="/$locale/auth"
        >
          {t("try-nakafa")}
        </Link>
      </span>
      <span className="contents" data-account="member">
        <Link
          activeOptions={EXACT_ACTIVE_OPTIONS}
          className={buttonVariants({ variant: "secondary" })}
          onClick={trackClick}
          to="/$locale/home"
        >
          {t("try-nakafa")}
        </Link>
      </span>
    </>
  );
}

/**
 * The header's call to action on a Nakafa School page: the school opens on the
 * start questionnaire, which signs the founder in first when they need it, and
 * every school begins with the free trial.
 */
export function SchoolCta() {
  const t = useTranslations("Marketing");
  const locale = useLocale();

  return (
    <Link
      className={buttonVariants({ variant: "secondary" })}
      onClick={() =>
        captureFunnelEvent({
          name: "marketing cta clicked",
          properties: { cta: "start-school", locale, surface: "header" },
        })
      }
      to="/$locale/school/new"
    >
      {t("start-school")}
    </Link>
  );
}
