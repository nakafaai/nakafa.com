import { ConvexFunctionDefinitions, RegisteredConvexFunction, type RegisteredFunctions } from "@confect/server";
import tableNames from "../../tableNames";
import groupLayer from "../../../classroom/passages.impl";

const forward = <Ctx, Args, Returns>(handler: (ctx: Ctx, args: Args) => Promise<Returns>) => (ctx: Ctx, args: Args) => handler(ctx, args);

const definitions = ConvexFunctionDefinitions.buildForGroup<typeof import("../../../classroom/passages.spec")["default"]>(tableNames, groupLayer);

/**
 * Registration tree consumed by the generated Convex entry point. Implement
 * handlers with `FunctionImpl.make` from `confect/_generated/server`. To invoke
 * a function, pass a leaf from `confect/_generated/refs` to a client or runner
 * rather than importing this tree.
 *
 * @internal
 */
export default {
["source"]: RegisteredConvexFunction.register({ ...definitions["source"], handler: forward(definitions["source"].handler) }),
["build"]: RegisteredConvexFunction.register({ ...definitions["build"], handler: forward(definitions["build"].handler) }),
["store"]: RegisteredConvexFunction.register({ ...definitions["store"], handler: forward(definitions["store"].handler) }),
["clear"]: RegisteredConvexFunction.register({ ...definitions["clear"], handler: forward(definitions["clear"].handler) }),
["rebuild"]: RegisteredConvexFunction.register({ ...definitions["rebuild"], handler: forward(definitions["rebuild"].handler) }),
["open"]: RegisteredConvexFunction.register({ ...definitions["open"], handler: forward(definitions["open"].handler) }),
} as RegisteredFunctions.FromGroupSpec<typeof import("../../../classroom/passages.spec")["default"]>;
