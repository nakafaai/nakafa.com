import { Schema } from "effect";

const FunnelLocaleSchema = Schema.Literals(["de", "en", "id", "ms"]);
const FunnelCurrencySchema = Schema.Literals(["EUR", "IDR", "MYR", "USD"]);
const FunnelRailSchema = Schema.Literals(["polar", "xendit"]);
const FunnelPlanSchema = Schema.Literals(["pro", "school", "topup"]);

const FunnelCtaSurfaceSchema = Schema.Literals([
  "closing",
  "header",
  "hero",
  "landing-pricing",
  "lesson-next",
  "pricing",
  "school-pricing",
]);

const FunnelCtaSchema = Schema.Literals([
  "ask-nina",
  "free-signup",
  "pro-upgrade",
  "start-learning",
  "start-school",
  "try-nakafa",
  "try-out",
]);

const FunnelOfferSurfaceSchema = Schema.Literals([
  "landing-pricing",
  "nina-chat",
  "pricing",
  "school-settings",
  "settings",
  "tryout-review",
]);

const FunnelPaywallPlanSchema = Schema.Literals(["free", "pro"]);

const FunnelPaywallActionSchema = Schema.Literals([
  "buy-credits",
  "review-credits",
  "upgrade-pro",
]);

/** A learner or visitor pressed a marketing or post-lesson call to action. */
export const marketingCtaClickedEventSchema = Schema.Struct({
  name: Schema.Literal("marketing cta clicked"),
  properties: Schema.Struct({
    cta: FunnelCtaSchema,
    locale: FunnelLocaleSchema,
    surface: FunnelCtaSurfaceSchema,
  }),
});

/** A learner or school opened an upgrade or checkout offer surface. */
export const checkoutOfferOpenedEventSchema = Schema.Struct({
  name: Schema.Literal("checkout offer opened"),
  properties: Schema.Struct({
    currency: FunnelCurrencySchema,
    plan: FunnelPlanSchema,
    rail: FunnelRailSchema,
    surface: FunnelOfferSurfaceSchema,
  }),
});

/** A learner hit the Nina credits limit in chat and saw the inline upgrade prompt. */
export const ninaPaywallViewedEventSchema = Schema.Struct({
  name: Schema.Literal("nina paywall viewed"),
  properties: Schema.Struct({
    plan: FunnelPaywallPlanSchema,
    surface: Schema.Literal("nina-chat"),
  }),
});

/** A learner pressed an upgrade or credits action from the Nina out-of-credits prompt. */
export const ninaPaywallClickedEventSchema = Schema.Struct({
  name: Schema.Literal("nina paywall clicked"),
  properties: Schema.Struct({
    action: FunnelPaywallActionSchema,
    plan: FunnelPaywallPlanSchema,
    surface: Schema.Literal("nina-chat"),
  }),
});

/** An authenticated checkout session was created for a priced offer. */
export const checkoutInitiatedEventSchema = Schema.Struct({
  name: Schema.Literal("checkout initiated"),
  properties: Schema.Struct({
    amount_minor: Schema.Int.check(Schema.isGreaterThanOrEqualTo(0)),
    currency: FunnelCurrencySchema,
    plan: FunnelPlanSchema,
    rail: FunnelRailSchema,
  }),
});

/** Closed funnel event contract carrying only allowlisted enums and minor amounts, with zero PII. */
const FunnelAnalyticsEventSchema = Schema.Union([
  marketingCtaClickedEventSchema,
  checkoutOfferOpenedEventSchema,
  ninaPaywallViewedEventSchema,
  ninaPaywallClickedEventSchema,
  checkoutInitiatedEventSchema,
]);

export type FunnelAnalyticsEvent = typeof FunnelAnalyticsEventSchema.Type;
export type FunnelOfferSurface = typeof FunnelOfferSurfaceSchema.Type;

/** Decodes one funnel event strictly, rejecting unknown names, invalid enums, or excess properties. */
export function decodeFunnelAnalyticsEvent(event: unknown) {
  return Schema.decodeUnknownOption(FunnelAnalyticsEventSchema)(event, {
    onExcessProperty: "error",
  });
}
