import { ConvexFunctionDefinitions, RegisteredConvexFunction, type RegisteredFunctions } from "@confect/server";
import tableNames from "../../tableNames";
import groupLayer from "../../../nina/memory.impl";

const forward = <Ctx, Args, Returns>(handler: (ctx: Ctx, args: Args) => Promise<Returns>) => (ctx: Ctx, args: Args) => handler(ctx, args);

const definitions = ConvexFunctionDefinitions.buildForGroup<typeof import("../../../nina/memory.spec")["default"]>(tableNames, groupLayer);

/**
 * Registration tree consumed by the generated Convex entry point. Implement
 * handlers with `FunctionImpl.make` from `confect/_generated/server`. To invoke
 * a function, pass a leaf from `confect/_generated/refs` to a client or runner
 * rather than importing this tree.
 *
 * @internal
 */
export default {
["list"]: RegisteredConvexFunction.register({ ...definitions["list"], handler: forward(definitions["list"].handler) }),
["state"]: RegisteredConvexFunction.register({ ...definitions["state"], handler: forward(definitions["state"].handler) }),
["add"]: RegisteredConvexFunction.register({ ...definitions["add"], handler: forward(definitions["add"].handler) }),
["edit"]: RegisteredConvexFunction.register({ ...definitions["edit"], handler: forward(definitions["edit"].handler) }),
["remove"]: RegisteredConvexFunction.register({ ...definitions["remove"], handler: forward(definitions["remove"].handler) }),
["pause"]: RegisteredConvexFunction.register({ ...definitions["pause"], handler: forward(definitions["pause"].handler) }),
["clear"]: RegisteredConvexFunction.register({ ...definitions["clear"], handler: forward(definitions["clear"].handler) }),
["lookup"]: RegisteredConvexFunction.register({ ...definitions["lookup"], handler: forward(definitions["lookup"].handler) }),
["paused"]: RegisteredConvexFunction.register({ ...definitions["paused"], handler: forward(definitions["paused"].handler) }),
["known"]: RegisteredConvexFunction.register({ ...definitions["known"], handler: forward(definitions["known"].handler) }),
["capture"]: RegisteredConvexFunction.register({ ...definitions["capture"], handler: forward(definitions["capture"].handler) }),
["drain"]: RegisteredConvexFunction.register({ ...definitions["drain"], handler: forward(definitions["drain"].handler) }),
["expire"]: RegisteredConvexFunction.register({ ...definitions["expire"], handler: forward(definitions["expire"].handler) }),
} as RegisteredFunctions.FromGroupSpec<typeof import("../../../nina/memory.spec")["default"]>;
