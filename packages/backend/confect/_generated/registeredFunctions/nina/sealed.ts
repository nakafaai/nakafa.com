import { ConvexFunctionDefinitions, RegisteredConvexFunction, type RegisteredFunctions } from "@confect/server";
import tableNames from "../../tableNames";
import groupLayer from "../../../nina/sealed.impl";

const forward = <Ctx, Args, Returns>(handler: (ctx: Ctx, args: Args) => Promise<Returns>) => (ctx: Ctx, args: Args) => handler(ctx, args);

const definitions = ConvexFunctionDefinitions.buildForGroup<typeof import("../../../nina/sealed.spec")["default"]>(tableNames, groupLayer);

/**
 * Registration tree consumed by the generated Convex entry point. Implement
 * handlers with `FunctionImpl.make` from `confect/_generated/server`. To invoke
 * a function, pass a leaf from `confect/_generated/refs` to a client or runner
 * rather than importing this tree.
 *
 * @internal
 */
export default {
["thread"]: RegisteredConvexFunction.register({ ...definitions["thread"], handler: forward(definitions["thread"].handler) }),
["message"]: RegisteredConvexFunction.register({ ...definitions["message"], handler: forward(definitions["message"].handler) }),
["seal"]: RegisteredConvexFunction.register({ ...definitions["seal"], handler: forward(definitions["seal"].handler) }),
["drain"]: RegisteredConvexFunction.register({ ...definitions["drain"], handler: forward(definitions["drain"].handler) }),
["candidates"]: RegisteredConvexFunction.register({ ...definitions["candidates"], handler: forward(definitions["candidates"].handler) }),
["recordFailure"]: RegisteredConvexFunction.register({ ...definitions["recordFailure"], handler: forward(definitions["recordFailure"].handler) }),
} as RegisteredFunctions.FromGroupSpec<typeof import("../../../nina/sealed.spec")["default"]>;
