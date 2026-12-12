import { ConvexFunctionDefinitions, RegisteredConvexFunction, type RegisteredFunctions } from "@confect/server";
import tableNames from "../../tableNames";
import groupLayer from "../../../practice/sessions.impl";

const forward = <Ctx, Args, Returns>(handler: (ctx: Ctx, args: Args) => Promise<Returns>) => (ctx: Ctx, args: Args) => handler(ctx, args);

const definitions = ConvexFunctionDefinitions.buildForGroup<typeof import("../../../practice/sessions.spec")["default"]>(tableNames, groupLayer);

/**
 * Registration tree consumed by the generated Convex entry point. Implement
 * handlers with `FunctionImpl.make` from `confect/_generated/server`. To invoke
 * a function, pass a leaf from `confect/_generated/refs` to a client or runner
 * rather than importing this tree.
 *
 * @internal
 */
export default {
["open"]: RegisteredConvexFunction.register({ ...definitions["open"], handler: forward(definitions["open"].handler) }),
["restart"]: RegisteredConvexFunction.register({ ...definitions["restart"], handler: forward(definitions["restart"].handler) }),
["check"]: RegisteredConvexFunction.register({ ...definitions["check"], handler: forward(definitions["check"].handler) }),
["state"]: RegisteredConvexFunction.register({ ...definitions["state"], handler: forward(definitions["state"].handler) }),
["content"]: RegisteredConvexFunction.register({ ...definitions["content"], handler: forward(definitions["content"].handler) }),
["summary"]: RegisteredConvexFunction.register({ ...definitions["summary"], handler: forward(definitions["summary"].handler) }),
["explain"]: RegisteredConvexFunction.register({ ...definitions["explain"], handler: forward(definitions["explain"].handler) }),
} as RegisteredFunctions.FromGroupSpec<typeof import("../../../practice/sessions.spec")["default"]>;
