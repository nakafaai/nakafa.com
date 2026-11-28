import { Id } from "@repo/backend/confect/_generated/id";
import {
  CreditLotDraw,
  CreditPoolDraw,
} from "@repo/backend/confect/credits/schema";
import { Schema } from "effect";

/**
 * Where a reservation's credits came from. A personal hold drew from the
 * learner's own balance: `lots` names the top-up packs it drew from, in the
 * order it drew them, and the rest of its credits came from the allowance. A
 * pool hold drew its whole reservation from the school pool `draw` names (K46),
 * and the member's own balance never moved.
 */
export const NinaCreditSource = Schema.Union([
  Schema.TaggedStruct("personal", { lots: Schema.Array(CreditLotDraw) }),
  Schema.TaggedStruct("pool", { draw: CreditPoolDraw }),
]);

/** The active Agent turn owns its refundable credit reservation. */
export const NinaCreditHold = Schema.Struct({
  userId: Id("users"),
  credits: Schema.Finite,
  creditsResetAt: Schema.Finite,
  planCreditGrantId: Schema.optionalKey(Id("creditTransactions")),
  transactionId: Id("creditTransactions"),
  source: NinaCreditSource,
});

export class NinaCreditError extends Schema.TaggedError<
  NinaCreditError,
  { readonly brand: unique symbol }
>()("NinaCreditError", {
  code: Schema.Literals([
    "INSUFFICIENT_CREDITS",
    "RATE_LIMITED",
    "NINA_CREDIT_IO_FAILED",
  ]),
  message: Schema.String,
}) {}
