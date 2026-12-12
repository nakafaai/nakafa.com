import { ConvexFunctionDefinitions, RegisteredConvexFunction, type RegisteredFunctions } from "@confect/server";
import groupLayer from "../../../billing/sessions.impl";

const forward = <Ctx, Args, Returns>(handler: (ctx: Ctx, args: Args) => Promise<Returns>) => (ctx: Ctx, args: Args) => handler(ctx, args);

const definitions = ConvexFunctionDefinitions.buildForGroup<typeof import("../../../billing/sessions.spec")["default"]>([], groupLayer);

/**
 * Registration tree consumed by the generated Convex entry point. Implement
 * handlers with `FunctionImpl.make` from `confect/_generated/server`. To invoke
 * a function, pass a leaf from `confect/_generated/refs` to a client or runner
 * rather than importing this tree.
 *
 * @internal
 */
export default {
["generateCheckoutLink"]: RegisteredConvexFunction.register({ ...definitions["generateCheckoutLink"], handler: forward(definitions["generateCheckoutLink"].handler) }),
["generateTopupCheckoutLink"]: RegisteredConvexFunction.register({ ...definitions["generateTopupCheckoutLink"], handler: forward(definitions["generateTopupCheckoutLink"].handler) }),
["generateCustomerPortalUrl"]: RegisteredConvexFunction.register({ ...definitions["generateCustomerPortalUrl"], handler: forward(definitions["generateCustomerPortalUrl"].handler) }),
} as RegisteredFunctions.FromGroupSpec<typeof import("../../../billing/sessions.spec")["default"]>;
