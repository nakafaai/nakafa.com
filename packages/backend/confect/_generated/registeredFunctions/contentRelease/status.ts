import { ConvexFunctionDefinitions, RegisteredConvexFunction, type RegisteredFunctions } from "@confect/server";
import tableNames from "../../tableNames";
import groupLayer from "../../../contentRelease/status.impl";

const forward = <Ctx, Args, Returns>(handler: (ctx: Ctx, args: Args) => Promise<Returns>) => (ctx: Ctx, args: Args) => handler(ctx, args);

const definitions = ConvexFunctionDefinitions.buildForGroup<typeof import("../../../contentRelease/status.spec")["default"]>(tableNames, groupLayer);

/**
 * Registration tree consumed by the generated Convex entry point. Implement
 * handlers with `FunctionImpl.make` from `confect/_generated/server`. To invoke
 * a function, pass a leaf from `confect/_generated/refs` to a client or runner
 * rather than importing this tree.
 *
 * @internal
 */
export default {
["getStatus"]: RegisteredConvexFunction.register({ ...definitions["getStatus"], handler: forward(definitions["getStatus"].handler) }),
["current"]: RegisteredConvexFunction.register({ ...definitions["current"], handler: forward(definitions["current"].handler) }),
} as RegisteredFunctions.FromGroupSpec<typeof import("../../../contentRelease/status.spec")["default"]>;
