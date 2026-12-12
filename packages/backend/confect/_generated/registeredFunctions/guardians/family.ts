import { ConvexFunctionDefinitions, RegisteredConvexFunction, type RegisteredFunctions } from "@confect/server";
import tableNames from "../../tableNames";
import groupLayer from "../../../guardians/family.impl";

const forward = <Ctx, Args, Returns>(handler: (ctx: Ctx, args: Args) => Promise<Returns>) => (ctx: Ctx, args: Args) => handler(ctx, args);

const definitions = ConvexFunctionDefinitions.buildForGroup<typeof import("../../../guardians/family.spec")["default"]>(tableNames, groupLayer);

/**
 * Registration tree consumed by the generated Convex entry point. Implement
 * handlers with `FunctionImpl.make` from `confect/_generated/server`. To invoke
 * a function, pass a leaf from `confect/_generated/refs` to a client or runner
 * rather than importing this tree.
 *
 * @internal
 */
export default {
["children"]: RegisteredConvexFunction.register({ ...definitions["children"], handler: forward(definitions["children"].handler) }),
["confirm"]: RegisteredConvexFunction.register({ ...definitions["confirm"], handler: forward(definitions["confirm"].handler) }),
["withdraw"]: RegisteredConvexFunction.register({ ...definitions["withdraw"], handler: forward(definitions["withdraw"].handler) }),
["grades"]: RegisteredConvexFunction.register({ ...definitions["grades"], handler: forward(definitions["grades"].handler) }),
["narratives"]: RegisteredConvexFunction.register({ ...definitions["narratives"], handler: forward(definitions["narratives"].handler) }),
} as RegisteredFunctions.FromGroupSpec<typeof import("../../../guardians/family.spec")["default"]>;
