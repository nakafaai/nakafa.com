"use client";

import type { MarketingTarget } from "@nakafa/aksara-contracts/visual/marketing";
import { buttonVariants } from "@repo/design-system/lib/button";
import { Array as Arr, Match, Option } from "effect";
import type { ReactNode } from "react";
import { usePageNavigation } from "@/lib/content/page/context";
import type { LinkTarget } from "@/lib/routing/link";
import { Link, TargetLink } from "@/lib/routing/link";
import { PublicPathLink } from "@/lib/routing/public/link";
import {
  CURRICULA_TARGET,
  PRICING_TARGET,
  SCHOOL_ENTER_TARGET,
  SCHOOL_PRICING_TARGET,
  SCHOOL_START_TARGET,
  SCHOOL_TARGET,
  TRYOUT_TARGET,
} from "@/lib/routing/target";
import { EXACT_ACTIVE_OPTIONS, LOCALE_ROUTE } from "@/lib/routing/tree";

const AUTH_TARGET = {
  from: LOCALE_ROUTE,
  to: "/$locale/auth",
} satisfies LinkTarget;

const CHAT_TARGET = {
  from: LOCALE_ROUTE,
  to: "/$locale/chat",
} satisfies LinkTarget;

/** Maps one typed consumer or School marketing target to its router destination. */
function targetOf(
  target: Exclude<MarketingTarget, "security-policy">
): LinkTarget {
  return Match.value(target).pipe(
    Match.when("auth", () => AUTH_TARGET),
    Match.when("chat", () => CHAT_TARGET),
    Match.when("curricula", () => CURRICULA_TARGET),
    Match.when("pricing", () => PRICING_TARGET),
    Match.when("school", () => SCHOOL_TARGET),
    Match.when("school-enter", () => SCHOOL_ENTER_TARGET),
    Match.when("school-new", () => SCHOOL_START_TARGET),
    Match.when("school-pricing", () => SCHOOL_PRICING_TARGET),
    Match.when("tryout", () => TRYOUT_TARGET),
    Match.exhaustive
  );
}

/**
 * Renders one typed marketing CTA button resolved per locale. Every action
 * targets either an in-page anchor or one verified Nakafa route target.
 */
export function MarketingActionLink({
  anchor,
  children,
  emphasis,
  target,
}: {
  readonly anchor?: string | undefined;
  readonly children: ReactNode;
  readonly emphasis: "primary" | "secondary";
  readonly target?: MarketingTarget | undefined;
}) {
  const securityPolicyPath = usePageNavigation((navigation) =>
    Option.getOrUndefined(
      Option.map(
        Arr.findFirst(
          navigation?.legalItems ?? [],
          ({ pageKey }) => pageKey === "security-policy"
        ),
        ({ publicPath }) => publicPath
      )
    )
  );
  const className = buttonVariants({
    size: "lg",
    variant: emphasis === "primary" ? "default" : "outline",
  });

  if (anchor !== undefined) {
    return (
      <a className={className} href={anchor}>
        {children}
      </a>
    );
  }

  if (target === undefined) {
    return null;
  }

  if (target === "security-policy") {
    if (securityPolicyPath !== undefined) {
      return (
        <PublicPathLink
          className={className}
          preload={false}
          publicPath={securityPolicyPath}
        >
          {children}
        </PublicPathLink>
      );
    }
    return (
      <Link
        className={className}
        params={{ _splat: "security-policy" }}
        preload={false}
        to="/$locale/$"
      >
        {children}
      </Link>
    );
  }

  return (
    <TargetLink
      activeOptions={EXACT_ACTIVE_OPTIONS}
      className={className}
      target={targetOf(target)}
    >
      {children}
    </TargetLink>
  );
}
