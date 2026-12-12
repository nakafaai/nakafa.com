import { ConvexFunctionDefinitions, RegisteredConvexFunction, type RegisteredFunctions } from "@confect/server";
import tableNames from "../../tableNames";
import groupLayer from "../../../credits/mutations.impl";

const forward = <Ctx, Args, Returns>(handler: (ctx: Ctx, args: Args) => Promise<Returns>) => (ctx: Ctx, args: Args) => handler(ctx, args);

const definitions = ConvexFunctionDefinitions.buildForGroup<typeof import("../../../credits/mutations.spec")["default"]>(tableNames, groupLayer);

/**
 * Registration tree consumed by the generated Convex entry point. Implement
 * handlers with `FunctionImpl.make` from `confect/_generated/server`. To invoke
 * a function, pass a leaf from `confect/_generated/refs` to a client or runner
 * rather than importing this tree.
 *
 * @internal
 */
export default {
["syncCreditResetPeriod"]: RegisteredConvexFunction.register({ ...definitions["syncCreditResetPeriod"], handler: forward(definitions["syncCreditResetPeriod"].handler) }),
["syncAllCreditResetPeriods"]: RegisteredConvexFunction.register({ ...definitions["syncAllCreditResetPeriods"], handler: forward(definitions["syncAllCreditResetPeriods"].handler) }),
} as RegisteredFunctions.FromGroupSpec<typeof import("../../../credits/mutations.spec")["default"]>;
