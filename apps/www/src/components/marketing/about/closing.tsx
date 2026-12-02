import { captureFunnelEvent } from "@repo/analytics/posthog/capture";
import { Nina } from "@repo/design-system/components/ui/nina";
import { Thing } from "@repo/design-system/components/ui/thing";
import { buttonVariants } from "@repo/design-system/lib/button";
import type { Array as Arr } from "effect";
import { useLocale, useTranslations } from "use-intl";
import { ClosingQuestion } from "@/components/marketing/about/closing/question";
import { NINA_SLOT } from "@/components/marketing/about/toys/slot";
import { MarketingSection } from "@/components/marketing/shared/section";
import { Link, TargetLink } from "@/lib/routing/link";
import { TRYOUT_TARGET } from "@/lib/routing/target";
import { EXACT_ACTIVE_OPTIONS } from "@/lib/routing/tree";

/**
 * The last part before the footer: a question that types its own topics, the
 * same two actions as the hero, and Nina playing ball.
 */
export function Closing() {
  const t = useTranslations("Landing");
  const tCommon = useTranslations("Common");
  const locale = useLocale();
  const topics: Arr.NonEmptyReadonlyArray<string> = [
    t("closing-topic-0"),
    t("closing-topic-1"),
    t("closing-topic-2"),
    t("closing-topic-3"),
    t("closing-topic-4"),
  ];

  return (
    <MarketingSection id="closing">
      <div className="mx-auto grid w-full max-w-4xl justify-items-center gap-10 text-center">
        <ClosingQuestion template={t.raw("closing-ask")} topics={topics} />
        <div className="flex flex-wrap items-center justify-center gap-3">
          <Link
            className={buttonVariants({ size: "lg", variant: "secondary" })}
            onClick={() =>
              captureFunnelEvent({
                name: "marketing cta clicked",
                properties: {
                  cta: "start-learning",
                  locale,
                  surface: "closing",
                },
              })
            }
            to="/$locale/curricula"
          >
            {tCommon("start-learning")}
          </Link>
          <TargetLink
            activeOptions={EXACT_ACTIVE_OPTIONS}
            className={buttonVariants({ size: "lg", variant: "outline" })}
            onClick={() =>
              captureFunnelEvent({
                name: "marketing cta clicked",
                properties: { cta: "try-out", locale, surface: "closing" },
              })
            }
            target={TRYOUT_TARGET}
          >
            {t("hero-tryout")}
          </TargetLink>
        </div>
        <div className="relative flex items-end justify-center">
          <span className="inline-block" id={NINA_SLOT.closing}>
            <Nina act="juggling" label="" size={240} whole />
          </span>
          <Thing className="absolute -end-4 bottom-4" name="balls" size={48} />
        </div>
      </div>
    </MarketingSection>
  );
}
