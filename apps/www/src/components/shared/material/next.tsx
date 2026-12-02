"use client";

import { StarsIcon, Target01Icon } from "@hugeicons/core-free-icons";
import { captureFunnelEvent } from "@repo/analytics/posthog/capture";
import { Button } from "@repo/design-system/components/ui/button";
import {
  Card,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@repo/design-system/components/ui/card";
import { HugeIcons } from "@repo/design-system/components/ui/huge-icons";
import { buttonVariants } from "@repo/design-system/lib/button";
import { useLocale, useTranslations } from "use-intl";
import { useAi } from "@/components/ai/context";
import { pageBodyVariants } from "@/components/shared/page/width";
import { TargetLink } from "@/lib/routing/link";
import { TRYOUT_TARGET } from "@/lib/routing/target";
import { EXACT_ACTIVE_OPTIONS } from "@/lib/routing/tree";

/**
 * Calm educational next-step card shown below a lesson body (outside any ad
 * frame so it works with AdBlock and on Pro alike), linking learners directly
 * to Try-out practice or asking Nina about the lesson they just read.
 */
export function MaterialNext({ title }: { title: string }) {
  const tAi = useTranslations("Ai");
  const tCommon = useTranslations("Common");
  const tSubject = useTranslations("Subject");
  const locale = useLocale();
  const setContextTitle = useAi((state) => state.setContextTitle);
  const setOpen = useAi((state) => state.setOpen);
  const warm = useAi((state) => state.warm);

  function handleAskNina() {
    captureFunnelEvent({
      name: "marketing cta clicked",
      properties: { cta: "ask-nina", locale, surface: "lesson-next" },
    });
    setContextTitle(title.trim() || null);
    setOpen(true);
  }

  return (
    <section
      aria-label={tSubject("lesson-next-title")}
      className="mt-10 [article:empty~&]:hidden"
    >
      <div className={pageBodyVariants()}>
        <Card size="sm">
          <CardHeader>
            <CardTitle>{tSubject("lesson-next-title")}</CardTitle>
            <CardDescription>
              {tSubject("lesson-next-description")}
            </CardDescription>
          </CardHeader>
          <CardFooter className="flex flex-wrap items-center gap-2">
            <TargetLink
              activeOptions={EXACT_ACTIVE_OPTIONS}
              className={buttonVariants({ variant: "outline" })}
              onClick={() =>
                captureFunnelEvent({
                  name: "marketing cta clicked",
                  properties: {
                    cta: "try-out",
                    locale,
                    surface: "lesson-next",
                  },
                })
              }
              target={TRYOUT_TARGET}
            >
              <HugeIcons icon={Target01Icon} />
              {tCommon("try-out")}
            </TargetLink>
            <Button
              onClick={handleAskNina}
              onFocus={warm}
              onMouseEnter={warm}
              type="button"
              variant="outline"
            >
              <HugeIcons icon={StarsIcon} />
              {tAi("ask-nina")}
            </Button>
          </CardFooter>
        </Card>
      </div>
    </section>
  );
}
