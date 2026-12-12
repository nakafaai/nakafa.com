import { ConvexFunctionDefinitions, RegisteredConvexFunction, type RegisteredFunctions } from "@confect/server";
import tableNames from "../../../tableNames";
import groupLayer from "../../../../tryouts/queries/history.impl";

const forward = <Ctx, Args, Returns>(handler: (ctx: Ctx, args: Args) => Promise<Returns>) => (ctx: Ctx, args: Args) => handler(ctx, args);

const definitions = ConvexFunctionDefinitions.buildForGroup<typeof import("../../../../tryouts/queries/history.spec")["default"]>(tableNames, groupLayer);

/**
 * Registration tree consumed by the generated Convex entry point. Implement
 * handlers with `FunctionImpl.make` from `confect/_generated/server`. To invoke
 * a function, pass a leaf from `confect/_generated/refs` to a client or runner
 * rather than importing this tree.
 *
 * @internal
 */
export default {
["recent"]: RegisteredConvexFunction.register({ ...definitions["recent"], handler: forward(definitions["recent"].handler) }),
["bySet"]: RegisteredConvexFunction.register({ ...definitions["bySet"], handler: forward(definitions["bySet"].handler) }),
} as RegisteredFunctions.FromGroupSpec<typeof import("../../../../tryouts/queries/history.spec")["default"]>;
