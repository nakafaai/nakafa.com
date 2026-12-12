import { ConvexFunctionDefinitions, RegisteredConvexFunction, type RegisteredFunctions } from "@confect/server";
import tableNames from "../../tableNames";
import groupLayer from "../../../integrations/reads.impl";

const forward = <Ctx, Args, Returns>(handler: (ctx: Ctx, args: Args) => Promise<Returns>) => (ctx: Ctx, args: Args) => handler(ctx, args);

const definitions = ConvexFunctionDefinitions.buildForGroup<typeof import("../../../integrations/reads.spec")["default"]>(tableNames, groupLayer);

/**
 * Registration tree consumed by the generated Convex entry point. Implement
 * handlers with `FunctionImpl.make` from `confect/_generated/server`. To invoke
 * a function, pass a leaf from `confect/_generated/refs` to a client or runner
 * rather than importing this tree.
 *
 * @internal
 */
export default {
["periods"]: RegisteredConvexFunction.register({ ...definitions["periods"], handler: forward(definitions["periods"].handler) }),
["cohorts"]: RegisteredConvexFunction.register({ ...definitions["cohorts"], handler: forward(definitions["cohorts"].handler) }),
["people"]: RegisteredConvexFunction.register({ ...definitions["people"], handler: forward(definitions["people"].handler) }),
["placements"]: RegisteredConvexFunction.register({ ...definitions["placements"], handler: forward(definitions["placements"].handler) }),
["grades"]: RegisteredConvexFunction.register({ ...definitions["grades"], handler: forward(definitions["grades"].handler) }),
["changes"]: RegisteredConvexFunction.register({ ...definitions["changes"], handler: forward(definitions["changes"].handler) }),
} as RegisteredFunctions.FromGroupSpec<typeof import("../../../integrations/reads.spec")["default"]>;
