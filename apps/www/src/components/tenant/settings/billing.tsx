import { QueryResult, useQuery } from "@confect/react";
import {
  CreditCardIcon,
  Diamond02Icon,
  Mail01Icon,
  UserAdd01Icon,
} from "@hugeicons/core-free-icons";
import { captureFunnelEvent } from "@repo/analytics/posthog/capture";
import billing from "@repo/backend/confect/_generated/refs/billing";
import { schoolTiers } from "@repo/backend/confect/billing/tiers";
import type { TenantSlug } from "@repo/backend/confect/tenancy/slug";
import { Button } from "@repo/design-system/components/ui/button";
import { CardContent } from "@repo/design-system/components/ui/card";
import { HugeIcons } from "@repo/design-system/components/ui/huge-icons";
import { Meter } from "@repo/design-system/components/ui/meter";
import { formatBytes } from "@repo/internationalization/src/formats";
import { DateTime, Option } from "effect";
import { useState } from "react";
import { useFormatter, useLocale, useTranslations } from "use-intl";
import { useConvexAuth } from "@/components/auth/convex";
import {
  CardSection,
  CardSectionActions,
  CardSectionFooter,
} from "@/components/shared/card/section";
import { ReadBoundary } from "@/components/tenant/read/boundary";
import { SchoolInvoicesCard } from "@/components/tenant/settings/invoices";
import { SchoolOrderDialog } from "@/components/tenant/settings/order";
import { SchoolSeatsDialog } from "@/components/tenant/settings/seats";
import { SettingsPage } from "@/components/tenant/settings/section";
import type { SchoolBilling } from "@/lib/billing/school";
import {
  openInvoice,
  paidPlan,
  planActionKey,
  transferMailto,
} from "@/lib/billing/school";

/** The school's billing in the settings frame, whose header shows while its body loads. */
export function SchoolBillingSettings({ slug }: { slug: TenantSlug }) {
  return (
    <SettingsPage>
      <ReadBoundary read={{ args: { slug }, ref: billing.school.overview }}>
        <SchoolBillingBody slug={slug} />
      </ReadBoundary>
    </SettingsPage>
  );
}

/** Reads the school's billing once the viewer's session has settled, then shows its plan, its accounts and its invoices. */
function SchoolBillingBody({ slug }: { slug: TenantSlug }) {
  const isSettled = useConvexAuth((auth) => !auth.isLoading);
  const overview = useQuery(
    billing.school.overview,
    isSettled ? { slug } : "skip"
  );

  if (QueryResult.isFailure(overview)) {
    throw overview.error;
  }
  if (!QueryResult.isSuccess(overview)) {
    return null;
  }

  return (
    <>
      <SchoolPlanCard billing={overview.value} />
      <SchoolAccountsCard billing={overview.value} />
      <SchoolInvoicesCard billing={overview.value} />
    </>
  );
}

/**
 * The plan of the school: the trial until its last day, Pro or Max over its period, or
 * a contract, with its shared AI credits and Drive. Its one action pays the open
 * invoice while one waits, and otherwise orders a plan: the first one after the trial,
 * or the next period of the plan that runs.
 */
function SchoolPlanCard({ billing: overview }: { billing: SchoolBilling }) {
  const t = useTranslations("SchoolSettings");
  const tCommon = useTranslations("Common");
  const locale = useLocale();
  const format = useFormatter();
  const [isOrdering, setIsOrdering] = useState(false);
  const { plan } = overview;
  const now = DateTime.toEpochMillis(DateTime.nowUnsafe());
  const open = openInvoice(overview, now);

  return (
    <CardSection
      description={
        plan.kind === "trial"
          ? t("billing-trial-description", {
              date: format.dateTime(plan.endsAt, "billing"),
            })
          : t("billing-paid-description", {
              date: format.dateTime(
                (plan.kind === "school" ? plan.validTo : plan.period.end) - 1,
                "billing"
              ),
            })
      }
      title={t(`billing-plan.${plan.kind}`)}
    >
      <CardContent>
        <dl className="grid grid-cols-[auto_1fr] items-baseline gap-x-4 gap-y-3 text-sm">
          <dt className="text-muted-foreground">{t("billing-credits")}</dt>
          <dd>
            {plan.kind === "trial"
              ? t("billing-credits-trial", {
                  total: format.number(schoolTiers.free.credits),
                })
              : t("billing-credits-used", {
                  total: format.number(plan.credits.capacity),
                  used: format.number(plan.credits.used),
                })}
          </dd>
          <dt className="text-muted-foreground">{tCommon("drive")}</dt>
          <dd>{formatBytes(overview.driveBytes, locale)}</dd>
        </dl>
      </CardContent>
      <CardSectionFooter
        hint={Option.match(open, {
          onNone: () =>
            t(
              plan.kind === "trial"
                ? "billing-trial-footer"
                : "billing-renew-footer"
            ),
          onSome: (invoice) =>
            t("billing-open-footer", {
              date: format.dateTime(invoice.dueAt, "billing"),
            }),
        })}
      >
        <CardSectionActions>
          {Option.match(open, {
            onNone: () => (
              <Button
                onClick={() => {
                  captureFunnelEvent({
                    name: "checkout offer opened",
                    properties: {
                      currency: overview.currency,
                      plan: "school",
                      rail: overview.rail,
                      surface: "school-settings",
                    },
                  });
                  setIsOrdering(true);
                }}
                type="button"
                variant={plan.kind === "trial" ? "default" : "outline"}
              >
                <HugeIcons icon={Diamond02Icon} />
                {t(planActionKey(overview))}
              </Button>
            ),
            onSome: (invoice) => (
              <SchoolPayButton
                link={invoice.paymentLink}
                number={invoice.number}
              />
            ),
          })}
        </CardSectionActions>
      </CardSectionFooter>
      {overview.rail === "polar" ? (
        <SchoolSeatsDialog
          billing={overview}
          open={isOrdering}
          setOpen={setIsOrdering}
        />
      ) : (
        <SchoolOrderDialog
          billing={overview}
          kind="plan"
          open={isOrdering}
          setOpen={setIsOrdering}
        />
      )}
    </CardSection>
  );
}

/** Pays the open invoice: on its hosted page while it holds one, or by a bank transfer that quotes its number. */
function SchoolPayButton({
  link,
  number,
}: {
  link: SchoolBilling["invoices"][number]["paymentLink"];
  number: SchoolBilling["invoices"][number]["number"];
}) {
  const t = useTranslations("SchoolSettings");

  return link === null ? (
    <Button
      disabled={number === ""}
      render={<a href={transferMailto(number)} title={t("invoice-transfer")} />}
    >
      <HugeIcons icon={Mail01Icon} />
      {t("invoice-transfer")}
    </Button>
  ) : (
    <Button
      render={
        <a
          href={link}
          rel="noopener"
          target="_blank"
          title={t("invoice-pay")}
        />
      }
    >
      <HugeIcons icon={CreditCardIcon} />
      {t("invoice-pay")}
    </Button>
  );
}

/**
 * The accounts of the school, every role counted once per person, against the accounts its
 * plan pays for. Its one action adds accounts to the plan that runs, for the days left in
 * its period; the trial has no plan to add them to, so it orders one.
 */
function SchoolAccountsCard({ billing: overview }: { billing: SchoolBilling }) {
  const t = useTranslations("SchoolSettings");
  const tCommon = useTranslations("Common");
  const format = useFormatter();
  const [isAdding, setIsAdding] = useState(false);
  const { limit, used } = overview.accounts;
  const running = paidPlan(overview);
  const kind = Option.isSome(running) ? "accounts" : "plan";

  return (
    <CardSection
      description={t("billing-accounts-description")}
      title={tCommon("accounts")}
    >
      <CardContent className="grid gap-2">
        <p className="text-sm tabular-nums">
          {t("billing-accounts-used", {
            total: format.number(limit),
            used: format.number(used),
          })}
        </p>
        <Meter
          label={tCommon("accounts")}
          percent={Math.min(Math.round((used / Math.max(limit, 1)) * 100), 100)}
        />
      </CardContent>
      <CardSectionFooter
        hint={
          Option.isSome(running)
            ? t("billing-accounts-footer")
            : t("billing-accounts-trial", {
                limit: format.number(schoolTiers.free.accounts),
              })
        }
      >
        <CardSectionActions>
          <Button
            onClick={() => {
              captureFunnelEvent({
                name: "checkout offer opened",
                properties: {
                  currency: overview.currency,
                  plan: "school",
                  rail: overview.rail,
                  surface: "school-settings",
                },
              });
              setIsAdding(true);
            }}
            type="button"
            variant="outline"
          >
            <HugeIcons icon={UserAdd01Icon} />
            {t("billing-more-title")}
          </Button>
        </CardSectionActions>
      </CardSectionFooter>
      {overview.rail === "polar" ? (
        <SchoolSeatsDialog
          billing={overview}
          open={isAdding}
          setOpen={setIsAdding}
        />
      ) : (
        <SchoolOrderDialog
          billing={overview}
          kind={kind}
          open={isAdding}
          setOpen={setIsAdding}
        />
      )}
    </CardSection>
  );
}
