import { ConvexFunctionDefinitions, RegisteredConvexFunction, type RegisteredFunctions } from "@confect/server";
import tableNames from "../../../tableNames";
import groupLayer from "../../../../contentRelease/runtime/active.impl";

const forward = <Ctx, Args, Returns>(handler: (ctx: Ctx, args: Args) => Promise<Returns>) => (ctx: Ctx, args: Args) => handler(ctx, args);

const definitions = ConvexFunctionDefinitions.buildForGroup<typeof import("../../../../contentRelease/runtime/active.spec")["default"]>(tableNames, groupLayer);

/**
 * Registration tree consumed by the generated Convex entry point. Implement
 * handlers with `FunctionImpl.make` from `confect/_generated/server`. To invoke
 * a function, pass a leaf from `confect/_generated/refs` to a client or runner
 * rather than importing this tree.
 *
 * @internal
 */
export default {
["read"]: RegisteredConvexFunction.register({ ...definitions["read"], handler: forward(definitions["read"].handler) }),
["frame"]: RegisteredConvexFunction.register({ ...definitions["frame"], handler: forward(definitions["frame"].handler) }),
["head"]: RegisteredConvexFunction.register({ ...definitions["head"], handler: forward(definitions["head"].handler) }),
["artifact"]: RegisteredConvexFunction.register({ ...definitions["artifact"], handler: forward(definitions["artifact"].handler) }),
["dates"]: RegisteredConvexFunction.register({ ...definitions["dates"], handler: forward(definitions["dates"].handler) }),
} as RegisteredFunctions.FromGroupSpec<typeof import("../../../../contentRelease/runtime/active.spec")["default"]>;
