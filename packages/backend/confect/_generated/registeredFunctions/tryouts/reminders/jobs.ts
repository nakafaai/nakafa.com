import { ConvexFunctionDefinitions, RegisteredConvexFunction, type RegisteredFunctions } from "@confect/server";
import tableNames from "../../../tableNames";
import groupLayer from "../../../../tryouts/reminders/jobs.impl";

const forward = <Ctx, Args, Returns>(handler: (ctx: Ctx, args: Args) => Promise<Returns>) => (ctx: Ctx, args: Args) => handler(ctx, args);

const definitions = ConvexFunctionDefinitions.buildForGroup<typeof import("../../../../tryouts/reminders/jobs.spec")["default"]>(tableNames, groupLayer);

/**
 * Registration tree consumed by the generated Convex entry point. Implement
 * handlers with `FunctionImpl.make` from `confect/_generated/server`. To invoke
 * a function, pass a leaf from `confect/_generated/refs` to a client or runner
 * rather than importing this tree.
 *
 * @internal
 */
export default {
["hour"]: RegisteredConvexFunction.register({ ...definitions["hour"], handler: forward(definitions["hour"].handler) }),
["readEmail"]: RegisteredConvexFunction.register({ ...definitions["readEmail"], handler: forward(definitions["readEmail"].handler) }),
["enqueueEmail"]: RegisteredConvexFunction.register({ ...definitions["enqueueEmail"], handler: forward(definitions["enqueueEmail"].handler) }),
["email"]: RegisteredConvexFunction.register({ ...definitions["email"], handler: forward(definitions["email"].handler) }),
} as RegisteredFunctions.FromGroupSpec<typeof import("../../../../tryouts/reminders/jobs.spec")["default"]>;
