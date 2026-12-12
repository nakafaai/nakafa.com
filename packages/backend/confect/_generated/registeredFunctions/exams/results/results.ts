import { ConvexFunctionDefinitions, RegisteredConvexFunction, type RegisteredFunctions } from "@confect/server";
import tableNames from "../../../tableNames";
import groupLayer from "../../../../exams/results/results.impl";

const forward = <Ctx, Args, Returns>(handler: (ctx: Ctx, args: Args) => Promise<Returns>) => (ctx: Ctx, args: Args) => handler(ctx, args);

const definitions = ConvexFunctionDefinitions.buildForGroup<typeof import("../../../../exams/results/results.spec")["default"]>(tableNames, groupLayer);

/**
 * Registration tree consumed by the generated Convex entry point. Implement
 * handlers with `FunctionImpl.make` from `confect/_generated/server`. To invoke
 * a function, pass a leaf from `confect/_generated/refs` to a client or runner
 * rather than importing this tree.
 *
 * @internal
 */
export default {
["overview"]: RegisteredConvexFunction.register({ ...definitions["overview"], handler: forward(definitions["overview"].handler) }),
["integrity"]: RegisteredConvexFunction.register({ ...definitions["integrity"], handler: forward(definitions["integrity"].handler) }),
["byStudent"]: RegisteredConvexFunction.register({ ...definitions["byStudent"], handler: forward(definitions["byStudent"].handler) }),
["byQuestion"]: RegisteredConvexFunction.register({ ...definitions["byQuestion"], handler: forward(definitions["byQuestion"].handler) }),
["questionStats"]: RegisteredConvexFunction.register({ ...definitions["questionStats"], handler: forward(definitions["questionStats"].handler) }),
["release"]: RegisteredConvexFunction.register({ ...definitions["release"], handler: forward(definitions["release"].handler) }),
["attempt"]: RegisteredConvexFunction.register({ ...definitions["attempt"], handler: forward(definitions["attempt"].handler) }),
["grade"]: RegisteredConvexFunction.register({ ...definitions["grade"], handler: forward(definitions["grade"].handler) }),
["mine"]: RegisteredConvexFunction.register({ ...definitions["mine"], handler: forward(definitions["mine"].handler) }),
} as RegisteredFunctions.FromGroupSpec<typeof import("../../../../exams/results/results.spec")["default"]>;
