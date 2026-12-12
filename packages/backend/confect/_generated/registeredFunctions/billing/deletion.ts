import { ConvexFunctionDefinitions, RegisteredConvexFunction, type RegisteredFunctions } from "@confect/server";
import tableNames from "../../tableNames";
import groupLayer from "../../../billing/deletion.impl";

const forward = <Ctx, Args, Returns>(handler: (ctx: Ctx, args: Args) => Promise<Returns>) => (ctx: Ctx, args: Args) => handler(ctx, args);

const definitions = ConvexFunctionDefinitions.buildForGroup<typeof import("../../../billing/deletion.spec")["default"]>(tableNames, groupLayer);

/**
 * Registration tree consumed by the generated Convex entry point. Implement
 * handlers with `FunctionImpl.make` from `confect/_generated/server`. To invoke
 * a function, pass a leaf from `confect/_generated/refs` to a client or runner
 * rather than importing this tree.
 *
 * @internal
 */
export default {
["readAccounts"]: RegisteredConvexFunction.register({ ...definitions["readAccounts"], handler: forward(definitions["readAccounts"].handler) }),
["readSubscriptions"]: RegisteredConvexFunction.register({ ...definitions["readSubscriptions"], handler: forward(definitions["readSubscriptions"].handler) }),
["deleteRows"]: RegisteredConvexFunction.register({ ...definitions["deleteRows"], handler: forward(definitions["deleteRows"].handler) }),
["cleanupDeletedUserBilling"]: RegisteredConvexFunction.register({ ...definitions["cleanupDeletedUserBilling"], handler: forward(definitions["cleanupDeletedUserBilling"].handler) }),
} as RegisteredFunctions.FromGroupSpec<typeof import("../../../billing/deletion.spec")["default"]>;
