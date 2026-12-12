import { ConvexFunctionDefinitions, RegisteredConvexFunction, type RegisteredFunctions } from "@confect/server";
import tableNames from "../../tableNames";
import groupLayer from "../../../contentRelease/activate.impl";

const forward = <Ctx, Args, Returns>(handler: (ctx: Ctx, args: Args) => Promise<Returns>) => (ctx: Ctx, args: Args) => handler(ctx, args);

const definitions = ConvexFunctionDefinitions.buildForGroup<typeof import("../../../contentRelease/activate.spec")["default"]>(tableNames, groupLayer);

/**
 * Registration tree consumed by the generated Convex entry point. Implement
 * handlers with `FunctionImpl.make` from `confect/_generated/server`. To invoke
 * a function, pass a leaf from `confect/_generated/refs` to a client or runner
 * rather than importing this tree.
 *
 * @internal
 */
export default {
["prepare"]: RegisteredConvexFunction.register({ ...definitions["prepare"], handler: forward(definitions["prepare"].handler) }),
["activate"]: RegisteredConvexFunction.register({ ...definitions["activate"], handler: forward(definitions["activate"].handler) }),
["prepareRecovery"]: RegisteredConvexFunction.register({ ...definitions["prepareRecovery"], handler: forward(definitions["prepareRecovery"].handler) }),
["activateRecovery"]: RegisteredConvexFunction.register({ ...definitions["activateRecovery"], handler: forward(definitions["activateRecovery"].handler) }),
} as RegisteredFunctions.FromGroupSpec<typeof import("../../../contentRelease/activate.spec")["default"]>;
