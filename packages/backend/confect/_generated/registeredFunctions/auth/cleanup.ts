import { ConvexFunctionDefinitions, RegisteredConvexFunction, type RegisteredFunctions } from "@confect/server";
import tableNames from "../../tableNames";
import groupLayer from "../../../auth/cleanup.impl";

const forward = <Ctx, Args, Returns>(handler: (ctx: Ctx, args: Args) => Promise<Returns>) => (ctx: Ctx, args: Args) => handler(ctx, args);

const definitions = ConvexFunctionDefinitions.buildForGroup<typeof import("../../../auth/cleanup.spec")["default"]>(tableNames, groupLayer);

/**
 * Registration tree consumed by the generated Convex entry point. Implement
 * handlers with `FunctionImpl.make` from `confect/_generated/server`. To invoke
 * a function, pass a leaf from `confect/_generated/refs` to a client or runner
 * rather than importing this tree.
 *
 * @internal
 */
export default {
["cleanupDeletedUser"]: RegisteredConvexFunction.register({ ...definitions["cleanupDeletedUser"], handler: forward(definitions["cleanupDeletedUser"].handler) }),
["drainDeletedUserData"]: RegisteredConvexFunction.register({ ...definitions["drainDeletedUserData"], handler: forward(definitions["drainDeletedUserData"].handler) }),
} as RegisteredFunctions.FromGroupSpec<typeof import("../../../auth/cleanup.spec")["default"]>;
