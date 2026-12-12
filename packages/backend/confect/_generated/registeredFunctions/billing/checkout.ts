import { ConvexFunctionDefinitions, RegisteredConvexFunction, type RegisteredFunctions } from "@confect/server";
import tableNames from "../../tableNames";
import groupLayer from "../../../billing/checkout.impl";

const forward = <Ctx, Args, Returns>(handler: (ctx: Ctx, args: Args) => Promise<Returns>) => (ctx: Ctx, args: Args) => handler(ctx, args);

const definitions = ConvexFunctionDefinitions.buildForGroup<typeof import("../../../billing/checkout.spec")["default"]>(tableNames, groupLayer);

/**
 * Registration tree consumed by the generated Convex entry point. Implement
 * handlers with `FunctionImpl.make` from `confect/_generated/server`. To invoke
 * a function, pass a leaf from `confect/_generated/refs` to a client or runner
 * rather than importing this tree.
 *
 * @internal
 */
export default {
["openAccount"]: RegisteredConvexFunction.register({ ...definitions["openAccount"], handler: forward(definitions["openAccount"].handler) }),
["recordCustomer"]: RegisteredConvexFunction.register({ ...definitions["recordCustomer"], handler: forward(definitions["recordCustomer"].handler) }),
["admitCheckout"]: RegisteredConvexFunction.register({ ...definitions["admitCheckout"], handler: forward(definitions["admitCheckout"].handler) }),
["mayAdoptCustomer"]: RegisteredConvexFunction.register({ ...definitions["mayAdoptCustomer"], handler: forward(definitions["mayAdoptCustomer"].handler) }),
["proHolding"]: RegisteredConvexFunction.register({ ...definitions["proHolding"], handler: forward(definitions["proHolding"].handler) }),
} as RegisteredFunctions.FromGroupSpec<typeof import("../../../billing/checkout.spec")["default"]>;
