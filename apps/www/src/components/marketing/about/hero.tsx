import { captureFunnelEvent } from "@repo/analytics/posthog/capture";
import { Nina } from "@repo/design-system/components/ui/nina";
import { buttonVariants } from "@repo/design-system/lib/button";
import { useLocale, useTranslations } from "use-intl";
import { HERO_NINA_ID } from "@/components/marketing/about/hero/id";
import { Link, TargetLink } from "@/lib/routing/link";
import { TRYOUT_TARGET } from "@/lib/routing/target";
import { EXACT_ACTIVE_OPTIONS } from "@/lib/routing/tree";

/**
 * The first part of the home page, in the middle of the screen: one sentence,
 * the line under it, two actions, and Nina reading whole below them. The
 * particles drift behind the words, wait until the page is painted, and rest
 * once the hero is off screen. The animals around the title and the things
 * around Nina are toys of the page, placed beside `HERO_NINA_ID`.
 */
export function Hero() {
  const t = useTranslations("Landing");
  const tCommon = useTranslations("Common");
  const locale = useLocale();

  return (
    <section
      className="relative isolate flex min-h-(--marketing-screen) scroll-mt-28 items-center overflow-hidden"
      id="hero"
    >
      <div className="relative mx-auto grid w-full max-w-3xl justify-items-center gap-6 px-6 pt-28 pb-16 text-center md:pt-24">
        <h1 className="text-[2.5rem] leading-[1.05] tracking-tight text-balance md:text-[3rem] lg:text-[4rem]">
          {t.rich("hero-title", {
            mark: (chunks) => <mark>{chunks}</mark>,
          })}
        </h1>
        <p className="text-muted-foreground max-w-md text-lg text-pretty md:text-xl">
          {t("hero-tag")}
        </p>
        <div className="flex flex-wrap items-center justify-center gap-3">
          <Link
            className={buttonVariants({ size: "lg" })}
            onClick={() =>
              captureFunnelEvent({
                name: "marketing cta clicked",
                properties: { cta: "start-learning", locale, surface: "hero" },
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
                properties: { cta: "try-out", locale, surface: "hero" },
              })
            }
            target={TRYOUT_TARGET}
          >
            {t("hero-tryout")}
          </TargetLink>
        </div>
        <div className="mt-6" id={HERO_NINA_ID}>
          <Nina act="answering" label="" size={240} whole />
        </div>
      </div>
    </section>
  );
}
