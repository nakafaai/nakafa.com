import { ConvexFunctionDefinitions, RegisteredConvexFunction, type RegisteredFunctions } from "@confect/server";
import tableNames from "../../tableNames";
import groupLayer from "../../../progress/queries.impl";

const forward = <Ctx, Args, Returns>(handler: (ctx: Ctx, args: Args) => Promise<Returns>) => (ctx: Ctx, args: Args) => handler(ctx, args);

const definitions = ConvexFunctionDefinitions.buildForGroup<typeof import("../../../progress/queries.spec")["default"]>(tableNames, groupLayer);

/**
 * Registration tree consumed by the generated Convex entry point. Implement
 * handlers with `FunctionImpl.make` from `confect/_generated/server`. To invoke
 * a function, pass a leaf from `confect/_generated/refs` to a client or runner
 * rather than importing this tree.
 *
 * @internal
 */
export default {
["growth"]: RegisteredConvexFunction.register({ ...definitions["growth"], handler: forward(definitions["growth"].handler) }),
["week"]: RegisteredConvexFunction.register({ ...definitions["week"], handler: forward(definitions["week"].handler) }),
["leaders"]: RegisteredConvexFunction.register({ ...definitions["leaders"], handler: forward(definitions["leaders"].handler) }),
["claims"]: RegisteredConvexFunction.register({ ...definitions["claims"], handler: forward(definitions["claims"].handler) }),
["medals"]: RegisteredConvexFunction.register({ ...definitions["medals"], handler: forward(definitions["medals"].handler) }),
} as RegisteredFunctions.FromGroupSpec<typeof import("../../../progress/queries.spec")["default"]>;
