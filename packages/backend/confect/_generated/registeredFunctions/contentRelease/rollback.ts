import { ConvexFunctionDefinitions, RegisteredConvexFunction, type RegisteredFunctions } from "@confect/server";
import tableNames from "../../tableNames";
import groupLayer from "../../../contentRelease/rollback.impl";

const forward = <Ctx, Args, Returns>(handler: (ctx: Ctx, args: Args) => Promise<Returns>) => (ctx: Ctx, args: Args) => handler(ctx, args);

const definitions = ConvexFunctionDefinitions.buildForGroup<typeof import("../../../contentRelease/rollback.spec")["default"]>(tableNames, groupLayer);

/**
 * Registration tree consumed by the generated Convex entry point. Implement
 * handlers with `FunctionImpl.make` from `confect/_generated/server`. To invoke
 * a function, pass a leaf from `confect/_generated/refs` to a client or runner
 * rather than importing this tree.
 *
 * @internal
 */
export default {
["prepareRollback"]: RegisteredConvexFunction.register({ ...definitions["prepareRollback"], handler: forward(definitions["prepareRollback"].handler) }),
["prepareRoutes"]: RegisteredConvexFunction.register({ ...definitions["prepareRoutes"], handler: forward(definitions["prepareRoutes"].handler) }),
} as RegisteredFunctions.FromGroupSpec<typeof import("../../../contentRelease/rollback.spec")["default"]>;
