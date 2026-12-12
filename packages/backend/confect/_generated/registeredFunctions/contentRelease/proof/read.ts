import { ConvexFunctionDefinitions, RegisteredConvexFunction, type RegisteredFunctions } from "@confect/server";
import tableNames from "../../../tableNames";
import groupLayer from "../../../../contentRelease/proof/read.impl";

const forward = <Ctx, Args, Returns>(handler: (ctx: Ctx, args: Args) => Promise<Returns>) => (ctx: Ctx, args: Args) => handler(ctx, args);

const definitions = ConvexFunctionDefinitions.buildForGroup<typeof import("../../../../contentRelease/proof/read.spec")["default"]>(tableNames, groupLayer);

/**
 * Registration tree consumed by the generated Convex entry point. Implement
 * handlers with `FunctionImpl.make` from `confect/_generated/server`. To invoke
 * a function, pass a leaf from `confect/_generated/refs` to a client or runner
 * rather than importing this tree.
 *
 * @internal
 */
export default {
["state"]: RegisteredConvexFunction.register({ ...definitions["state"], handler: forward(definitions["state"].handler) }),
["artifactPlan"]: RegisteredConvexFunction.register({ ...definitions["artifactPlan"], handler: forward(definitions["artifactPlan"].handler) }),
["artifactBatch"]: RegisteredConvexFunction.register({ ...definitions["artifactBatch"], handler: forward(definitions["artifactBatch"].handler) }),
["page"]: RegisteredConvexFunction.register({ ...definitions["page"], handler: forward(definitions["page"].handler) }),
["routePage"]: RegisteredConvexFunction.register({ ...definitions["routePage"], handler: forward(definitions["routePage"].handler) }),
} as RegisteredFunctions.FromGroupSpec<typeof import("../../../../contentRelease/proof/read.spec")["default"]>;
