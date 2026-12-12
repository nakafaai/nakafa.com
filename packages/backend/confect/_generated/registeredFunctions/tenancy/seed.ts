import { ConvexFunctionDefinitions, RegisteredConvexFunction, type RegisteredFunctions } from "@confect/server";
import tableNames from "../../tableNames";
import groupLayer from "../../../tenancy/seed.impl";

const forward = <Ctx, Args, Returns>(handler: (ctx: Ctx, args: Args) => Promise<Returns>) => (ctx: Ctx, args: Args) => handler(ctx, args);

const definitions = ConvexFunctionDefinitions.buildForGroup<typeof import("../../../tenancy/seed.spec")["default"]>(tableNames, groupLayer);

/**
 * Registration tree consumed by the generated Convex entry point. Implement
 * handlers with `FunctionImpl.make` from `confect/_generated/server`. To invoke
 * a function, pass a leaf from `confect/_generated/refs` to a client or runner
 * rather than importing this tree.
 *
 * @internal
 */
export default {
["teacher"]: RegisteredConvexFunction.register({ ...definitions["teacher"], handler: forward(definitions["teacher"].handler) }),
["expired"]: RegisteredConvexFunction.register({ ...definitions["expired"], handler: forward(definitions["expired"].handler) }),
["student"]: RegisteredConvexFunction.register({ ...definitions["student"], handler: forward(definitions["student"].handler) }),
["invitation"]: RegisteredConvexFunction.register({ ...definitions["invitation"], handler: forward(definitions["invitation"].handler) }),
} as RegisteredFunctions.FromGroupSpec<typeof import("../../../tenancy/seed.spec")["default"]>;
