import { ConvexFunctionDefinitions, RegisteredConvexFunction, type RegisteredFunctions } from "@confect/server";
import tableNames from "../../tableNames";
import groupLayer from "../../../exams/seed.impl";

const forward = <Ctx, Args, Returns>(handler: (ctx: Ctx, args: Args) => Promise<Returns>) => (ctx: Ctx, args: Args) => handler(ctx, args);

const definitions = ConvexFunctionDefinitions.buildForGroup<typeof import("../../../exams/seed.spec")["default"]>(tableNames, groupLayer);

/**
 * Registration tree consumed by the generated Convex entry point. Implement
 * handlers with `FunctionImpl.make` from `confect/_generated/server`. To invoke
 * a function, pass a leaf from `confect/_generated/refs` to a client or runner
 * rather than importing this tree.
 *
 * @internal
 */
export default {
["sitting"]: RegisteredConvexFunction.register({ ...definitions["sitting"], handler: forward(definitions["sitting"].handler) }),
["load"]: RegisteredConvexFunction.register({ ...definitions["load"], handler: forward(definitions["load"].handler) }),
["seats"]: RegisteredConvexFunction.register({ ...definitions["seats"], handler: forward(definitions["seats"].handler) }),
["answers"]: RegisteredConvexFunction.register({ ...definitions["answers"], handler: forward(definitions["answers"].handler) }),
} as RegisteredFunctions.FromGroupSpec<typeof import("../../../exams/seed.spec")["default"]>;
