import type { BillingCurrency } from "@repo/backend/confect/billing/catalog";
import {
  proMonthlyPrices,
  proYearlyPrices,
  topUpPrices,
} from "@repo/backend/confect/billing/catalog";
import type { SchoolTierKey } from "@repo/backend/confect/billing/tiers";
import {
  SCHOOL_CREDIT_PACK_MONTHS,
  SCHOOL_TRIAL_DAYS,
  schoolAccount,
  schoolAddOns,
  schoolPeriodDiscounts,
  schoolTiers,
} from "@repo/backend/confect/billing/tiers";
import {
  getPlanCreditConfig,
  NINA_RESPONSE_CREDITS,
  TOP_UP_PACK_CREDITS,
  TOP_UP_VALIDITY_MONTHS,
} from "@repo/backend/confect/credits/constants";
import { LOCALES } from "@repo/internationalization/src/locale";
import { COMPANY_IDENTITY, COMPANY_SERVICE_COUNTRIES } from "@repo/seo/company";
import { Schema } from "effect";
import { formatSchoolPrice, toMajorUnits } from "@/lib/pricing/school";

/** Megabytes in one gigabyte under Nakafa School's decimal storage unit. */
const MEGABYTES_PER_GIGABYTE = 1000;

/** Megabytes in one terabyte under Nakafa School's decimal storage unit. */
const MEGABYTES_PER_TERABYTE = 1_000_000;

/**
 * Single source of truth for factual product numbers cited across marketing,
 * feature, and comparison pages. Every value derives from the billing catalog,
 * School tier registry, credit ledger constants, locale registry, or company
 * identity so marketing pages never drift from live product behavior.
 */
export const PRODUCT_FACTS = {
  company: {
    brandName: COMPANY_IDENTITY.brandName,
    legalName: COMPANY_IDENTITY.legalName,
    localeCount: LOCALES.length,
    locales: LOCALES,
    serviceCountries: COMPANY_SERVICE_COUNTRIES,
    url: COMPANY_IDENTITY.url,
  },
  consumer: {
    freeDailyCredits: getPlanCreditConfig("free").amount,
    ninaResponseCredits: NINA_RESPONSE_CREDITS,
    proMonthlyCredits: getPlanCreditConfig("pro").amount,
    proMonthlyPrices,
    proYearlyPrices,
    topUpPackCredits: TOP_UP_PACK_CREDITS,
    topUpPrices,
    topUpValidityMonths: TOP_UP_VALIDITY_MONTHS,
  },
  school: {
    addedAccount: schoolAccount,
    addOns: schoolAddOns,
    creditPackMonths: SCHOOL_CREDIT_PACK_MONTHS,
    periodDiscounts: schoolPeriodDiscounts,
    tiers: schoolTiers,
    trialDays: SCHOOL_TRIAL_DAYS,
  },
} as const;

/** Structured consumer Pro offer summary for one billing currency. */
const ConsumerOfferSummarySchema = Schema.Struct({
  currency: Schema.Literals(["EUR", "IDR", "MYR", "USD"]),
  freeDailyCredits: Schema.Int,
  monthlyAmount: Schema.Finite,
  monthlyFormatted: Schema.String,
  proMonthlyCredits: Schema.Int,
  topUpAmount: Schema.Finite,
  topUpCredits: Schema.Int,
  topUpFormatted: Schema.String,
  yearlyAmount: Schema.Finite,
  yearlyFormatted: Schema.String,
});
type ConsumerOfferSummary = typeof ConsumerOfferSummarySchema.Type;

/** Structured School tier summary for one plan and billing currency. */
const SchoolTierSummarySchema = Schema.Struct({
  accounts: Schema.Int,
  credits: Schema.Int,
  creditsRenew: Schema.Boolean,
  currency: Schema.Literals(["EUR", "IDR", "MYR", "USD"]),
  monthlyAmount: Schema.Finite,
  monthlyFormatted: Schema.String,
  storageLabel: Schema.String,
  storageMegabytes: Schema.Int,
  tier: Schema.Literals(["free", "pro", "max"]),
});
type SchoolTierSummary = typeof SchoolTierSummarySchema.Type;

/** Formats Nakafa School decimal storage megabytes into a concise human label. */
export function formatStorageMegabytes(megabytes: number): string {
  if (megabytes >= MEGABYTES_PER_TERABYTE) {
    return `${megabytes / MEGABYTES_PER_TERABYTE} TB`;
  }
  if (megabytes >= MEGABYTES_PER_GIGABYTE) {
    return `${megabytes / MEGABYTES_PER_GIGABYTE} GB`;
  }
  return `${megabytes} MB`;
}

/** Reads the consumer Free, Pro, and credit top-up summary for one currency. */
export function readConsumerOfferSummary(
  currency: BillingCurrency
): ConsumerOfferSummary {
  const monthlyMinor = PRODUCT_FACTS.consumer.proMonthlyPrices[currency];
  const yearlyMinor = PRODUCT_FACTS.consumer.proYearlyPrices[currency];
  const topUpMinor = PRODUCT_FACTS.consumer.topUpPrices[currency];
  return {
    currency,
    freeDailyCredits: PRODUCT_FACTS.consumer.freeDailyCredits,
    monthlyAmount: toMajorUnits(currency, monthlyMinor),
    monthlyFormatted: formatSchoolPrice(currency, monthlyMinor),
    proMonthlyCredits: PRODUCT_FACTS.consumer.proMonthlyCredits,
    topUpAmount: toMajorUnits(currency, topUpMinor),
    topUpCredits: PRODUCT_FACTS.consumer.topUpPackCredits,
    topUpFormatted: formatSchoolPrice(currency, topUpMinor),
    yearlyAmount: toMajorUnits(currency, yearlyMinor),
    yearlyFormatted: formatSchoolPrice(currency, yearlyMinor),
  };
}

/** Reads one School tier summary in the requested billing currency. */
export function readSchoolTierSummary(
  tier: SchoolTierKey,
  currency: BillingCurrency
): SchoolTierSummary {
  const plan = PRODUCT_FACTS.school.tiers[tier];
  const monthlyMinor = plan.monthly[currency];
  return {
    accounts: plan.accounts,
    credits: plan.credits,
    creditsRenew: plan.creditsRenew,
    currency,
    monthlyAmount: toMajorUnits(currency, monthlyMinor),
    monthlyFormatted: formatSchoolPrice(currency, monthlyMinor),
    storageLabel: formatStorageMegabytes(plan.storageMegabytes),
    storageMegabytes: plan.storageMegabytes,
    tier,
  };
}
