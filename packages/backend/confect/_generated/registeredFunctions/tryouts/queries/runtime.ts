import { ConvexFunctionDefinitions, RegisteredConvexFunction, type RegisteredFunctions } from "@confect/server";
import tableNames from "../../../tableNames";
import groupLayer from "../../../../tryouts/queries/runtime.impl";

const forward = <Ctx, Args, Returns>(handler: (ctx: Ctx, args: Args) => Promise<Returns>) => (ctx: Ctx, args: Args) => handler(ctx, args);

const definitions = ConvexFunctionDefinitions.buildForGroup<typeof import("../../../../tryouts/queries/runtime.spec")["default"]>(tableNames, groupLayer);

/**
 * Registration tree consumed by the generated Convex entry point. Implement
 * handlers with `FunctionImpl.make` from `confect/_generated/server`. To invoke
 * a function, pass a leaf from `confect/_generated/refs` to a client or runner
 * rather than importing this tree.
 *
 * @internal
 */
export default {
["getSetAttemptState"]: RegisteredConvexFunction.register({ ...definitions["getSetAttemptState"], handler: forward(definitions["getSetAttemptState"].handler) }),
["getSectionAttemptState"]: RegisteredConvexFunction.register({ ...definitions["getSectionAttemptState"], handler: forward(definitions["getSectionAttemptState"].handler) }),
} as RegisteredFunctions.FromGroupSpec<typeof import("../../../../tryouts/queries/runtime.spec")["default"]>;
