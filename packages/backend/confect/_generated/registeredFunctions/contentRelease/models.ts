import { ConvexFunctionDefinitions, RegisteredConvexFunction, type RegisteredFunctions } from "@confect/server";
import tableNames from "../../tableNames";
import groupLayer from "../../../contentRelease/models.impl";

const forward = <Ctx, Args, Returns>(handler: (ctx: Ctx, args: Args) => Promise<Returns>) => (ctx: Ctx, args: Args) => handler(ctx, args);

const definitions = ConvexFunctionDefinitions.buildForGroup<typeof import("../../../contentRelease/models.spec")["default"]>(tableNames, groupLayer);

/**
 * Registration tree consumed by the generated Convex entry point. Implement
 * handlers with `FunctionImpl.make` from `confect/_generated/server`. To invoke
 * a function, pass a leaf from `confect/_generated/refs` to a client or runner
 * rather than importing this tree.
 *
 * @internal
 */
export default {
["restart"]: RegisteredConvexFunction.register({ ...definitions["restart"], handler: forward(definitions["restart"].handler) }),
["status"]: RegisteredConvexFunction.register({ ...definitions["status"], handler: forward(definitions["status"].handler) }),
["resume"]: RegisteredConvexFunction.register({ ...definitions["resume"], handler: forward(definitions["resume"].handler) }),
} as RegisteredFunctions.FromGroupSpec<typeof import("../../../contentRelease/models.spec")["default"]>;
