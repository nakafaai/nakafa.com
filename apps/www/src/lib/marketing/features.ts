import type { BillingCurrency } from "@repo/backend/confect/billing/catalog";
import type { Locale } from "@repo/internationalization/src/locale";
import { Array as Arr, Match } from "effect";
import {
  formatStorageMegabytes,
  PRODUCT_FACTS,
  readConsumerOfferSummary,
  readSchoolTierSummary,
} from "@/lib/marketing/facts";

/** Public slugs for bespoke consumer feature pages under `/{locale}/features/*`. */
export const CONSUMER_FEATURE_SLUGS = [
  "3d-labs",
  "ai-tutor",
  "curriculum",
  "for-parents",
  "practice",
  "tryout",
] as const;

/** Public slugs for bespoke Nakafa School capability pages under `/{locale}/school/*`. */
export const SCHOOL_CAPABILITY_SLUGS = [
  "classroom",
  "exams",
  "insight",
  "parents",
  "reports",
  "security",
] as const;

/** Canonical relative paths for every consumer feature page, in lexical order. */
export const CONSUMER_FEATURE_ROUTES = Arr.map(
  CONSUMER_FEATURE_SLUGS,
  (slug) => `/features/${slug}` as const
);

/** Canonical relative paths for every School capability page, in lexical order. */
export const SCHOOL_CAPABILITY_ROUTES = Arr.map(
  SCHOOL_CAPABILITY_SLUGS,
  (slug) => `/school/${slug}` as const
);

/** Numbered FAQ keys shared by every bespoke feature and School capability page. */
export const BESPOKE_FAQ_KEYS = ["1", "2", "3"] as const;

/** Numbered workflow step keys shared by every bespoke feature and School capability page. */
export const BESPOKE_STEP_KEYS = ["1", "2", "3"] as const;

/** Numbered proof metric keys for 3-card bespoke proof sections. */
export const BESPOKE_PROOF_KEYS_3 = ["1", "2", "3"] as const;

/** Numbered proof metric keys for 4-card bespoke proof sections. */
export const BESPOKE_PROOF_KEYS_4 = ["1", "2", "3", "4"] as const;

/** Maps a display locale to the primary billing currency used in static copy examples. */
function currencyForLocale(locale: Locale): BillingCurrency {
  return Match.value(locale).pipe(
    Match.when("id", () => "IDR" as const),
    Match.when("ms", () => "MYR" as const),
    Match.when("de", () => "EUR" as const),
    Match.orElse(() => "USD" as const)
  );
}

/** Reads locale-matched consumer pricing and credit facts for static marketing copy. */
export function readConsumerFactsForLocale(locale: Locale) {
  const offer = readConsumerOfferSummary(currencyForLocale(locale));
  return {
    freeDailyCredits: offer.freeDailyCredits,
    localeCount: PRODUCT_FACTS.company.localeCount,
    monthlyFormatted: offer.monthlyFormatted,
    ninaResponseCredits: PRODUCT_FACTS.consumer.ninaResponseCredits,
    proMonthlyCredits: offer.proMonthlyCredits,
    topUpCredits: offer.topUpCredits,
    topUpFormatted: offer.topUpFormatted,
    yearlyFormatted: offer.yearlyFormatted,
  };
}

/** Reads locale-matched Nakafa School tier, quota, and storage facts for static marketing copy. */
export function readSchoolFactsForLocale(locale: Locale) {
  const currency = currencyForLocale(locale);
  const free = readSchoolTierSummary("free", currency);
  const pro = readSchoolTierSummary("pro", currency);
  const max = readSchoolTierSummary("max", currency);
  return {
    addedAccountCredits: PRODUCT_FACTS.school.addedAccount.credits,
    addedAccountStorage: formatStorageMegabytes(
      PRODUCT_FACTS.school.addedAccount.storageMegabytes
    ),
    freeAccounts: free.accounts,
    freeStorage: free.storageLabel,
    localeCount: PRODUCT_FACTS.company.localeCount,
    maxAccounts: max.accounts,
    maxCredits: max.credits,
    maxMonthlyFormatted: max.monthlyFormatted,
    maxStorage: max.storageLabel,
    proAccounts: pro.accounts,
    proCredits: pro.credits,
    proMonthlyFormatted: pro.monthlyFormatted,
    proStorage: pro.storageLabel,
    trialDays: PRODUCT_FACTS.school.trialDays,
  };
}
