import { ConvexFunctionDefinitions, RegisteredConvexFunction, type RegisteredFunctions } from "@confect/server";
import tableNames from "../../../tableNames";
import groupLayer from "../../../../contentRelease/snapshot/read.impl";

const forward = <Ctx, Args, Returns>(handler: (ctx: Ctx, args: Args) => Promise<Returns>) => (ctx: Ctx, args: Args) => handler(ctx, args);

const definitions = ConvexFunctionDefinitions.buildForGroup<typeof import("../../../../contentRelease/snapshot/read.spec")["default"]>(tableNames, groupLayer);

/**
 * Registration tree consumed by the generated Convex entry point. Implement
 * handlers with `FunctionImpl.make` from `confect/_generated/server`. To invoke
 * a function, pass a leaf from `confect/_generated/refs` to a client or runner
 * rather than importing this tree.
 *
 * @internal
 */
export default {
["manifest"]: RegisteredConvexFunction.register({ ...definitions["manifest"], handler: forward(definitions["manifest"].handler) }),
["batchCount"]: RegisteredConvexFunction.register({ ...definitions["batchCount"], handler: forward(definitions["batchCount"].handler) }),
["rows"]: RegisteredConvexFunction.register({ ...definitions["rows"], handler: forward(definitions["rows"].handler) }),
} as RegisteredFunctions.FromGroupSpec<typeof import("../../../../contentRelease/snapshot/read.spec")["default"]>;
