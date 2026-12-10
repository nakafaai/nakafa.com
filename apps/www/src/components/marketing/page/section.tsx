"use client";

import type { NinaAct } from "@nakafa/aksara-contracts/visual/nina";
import { Nina } from "@repo/design-system/components/ui/nina";
import { cva } from "class-variance-authority";
import type { ReactNode } from "react";

const sectionSurfaceVariants = cva(
  "grid min-h-(--marketing-screen) scroll-mt-16 content-center px-6 py-20 lg:px-10 lg:py-28",
  {
    defaultVariants: { tone: "page" },
    variants: {
      tone: {
        dark: "bg-nina-ink text-nina-face",
        page: "",
      },
    },
  }
);

const leadToneVariants = cva("max-w-2xl text-lg text-pretty sm:text-xl", {
  defaultVariants: { tone: "page" },
  variants: {
    tone: {
      dark: "text-nina-face/80",
      page: "text-muted-foreground",
    },
  },
});

/**
 * Editorial section band for Aksara-authored marketing and comparison pages.
 * Keeps a calm centered header with an optional unique Nina act and gives
 * embedded prose, tables, 3D STEM labs, and live product showcases room to breathe.
 */
export function MarketingPageSection({
  children,
  id,
  lead,
  ninaAct,
  title,
  tone = "page",
}: {
  readonly children?: ReactNode;
  readonly id: string;
  readonly lead?: string | undefined;
  readonly ninaAct?: NinaAct | undefined;
  readonly title: string;
  readonly tone?: "dark" | "page" | undefined;
}) {
  const titleId = `${id}-title`;

  return (
    <section
      aria-labelledby={titleId}
      className={sectionSurfaceVariants({ tone })}
      id={id}
    >
      <div className="mx-auto grid w-full max-w-5xl gap-10">
        <div className="mx-auto grid max-w-3xl justify-items-center gap-4 text-center">
          {ninaAct === undefined ? null : (
            <div className="mb-2">
              <Nina act={ninaAct} label="" size={160} whole />
            </div>
          )}
          <h2
            className="text-3xl tracking-tight text-balance sm:text-4xl"
            id={titleId}
          >
            {title}
          </h2>
          {lead === undefined ? null : (
            <p className={leadToneVariants({ tone })}>{lead}</p>
          )}
        </div>
        {children === undefined ? null : (
          <div className="mx-auto grid w-full max-w-5xl gap-6 [&>blockquote]:mx-auto [&>blockquote]:w-full [&>blockquote]:max-w-3xl [&>h3]:mx-auto [&>h3]:w-full [&>h3]:max-w-3xl [&>ol]:mx-auto [&>ol]:w-full [&>ol]:max-w-3xl [&>p]:mx-auto [&>p]:w-full [&>p]:max-w-3xl [&>ul]:mx-auto [&>ul]:w-full [&>ul]:max-w-3xl">
            {children}
          </div>
        )}
      </div>
    </section>
  );
}
