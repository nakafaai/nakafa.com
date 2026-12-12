import { ConvexFunctionDefinitions, RegisteredConvexFunction, type RegisteredFunctions } from "@confect/server";
import tableNames from "../tableNames";
import groupLayer from "../../bucket.impl";

const forward = <Ctx, Args, Returns>(handler: (ctx: Ctx, args: Args) => Promise<Returns>) => (ctx: Ctx, args: Args) => handler(ctx, args);

const definitions = ConvexFunctionDefinitions.buildForGroup<typeof import("../../bucket.spec")["default"]>(tableNames, groupLayer);

/**
 * Registration tree consumed by the generated Convex entry point. Implement
 * handlers with `FunctionImpl.make` from `confect/_generated/server`. To invoke
 * a function, pass a leaf from `confect/_generated/refs` to a client or runner
 * rather than importing this tree.
 *
 * @internal
 */
export default {
["file"]: RegisteredConvexFunction.register({ ...definitions["file"], handler: forward(definitions["file"].handler) }),
["markStored"]: RegisteredConvexFunction.register({ ...definitions["markStored"], handler: forward(definitions["markStored"].handler) }),
["reserveStored"]: RegisteredConvexFunction.register({ ...definitions["reserveStored"], handler: forward(definitions["reserveStored"].handler) }),
["discard"]: RegisteredConvexFunction.register({ ...definitions["discard"], handler: forward(definitions["discard"].handler) }),
["removeObjects"]: RegisteredConvexFunction.register({ ...definitions["removeObjects"], handler: forward(definitions["removeObjects"].handler) }),
["sweep"]: RegisteredConvexFunction.register({ ...definitions["sweep"], handler: forward(definitions["sweep"].handler) }),
} as RegisteredFunctions.FromGroupSpec<typeof import("../../bucket.spec")["default"]>;
