import { ConvexFunctionDefinitions, RegisteredConvexFunction, type RegisteredFunctions } from "@confect/server";
import tableNames from "../../../tableNames";
import groupLayer from "../../../../contents/sections/rows.impl";

const forward = <Ctx, Args, Returns>(handler: (ctx: Ctx, args: Args) => Promise<Returns>) => (ctx: Ctx, args: Args) => handler(ctx, args);

const definitions = ConvexFunctionDefinitions.buildForGroup<typeof import("../../../../contents/sections/rows.spec")["default"]>(tableNames, groupLayer);

/**
 * Registration tree consumed by the generated Convex entry point. Implement
 * handlers with `FunctionImpl.make` from `confect/_generated/server`. To invoke
 * a function, pass a leaf from `confect/_generated/refs` to a client or runner
 * rather than importing this tree.
 *
 * @internal
 */
export default {
["lessons"]: RegisteredConvexFunction.register({ ...definitions["lessons"], handler: forward(definitions["lessons"].handler) }),
["surah"]: RegisteredConvexFunction.register({ ...definitions["surah"], handler: forward(definitions["surah"].handler) }),
["stored"]: RegisteredConvexFunction.register({ ...definitions["stored"], handler: forward(definitions["stored"].handler) }),
["save"]: RegisteredConvexFunction.register({ ...definitions["save"], handler: forward(definitions["save"].handler) }),
["prune"]: RegisteredConvexFunction.register({ ...definitions["prune"], handler: forward(definitions["prune"].handler) }),
["finish"]: RegisteredConvexFunction.register({ ...definitions["finish"], handler: forward(definitions["finish"].handler) }),
} as RegisteredFunctions.FromGroupSpec<typeof import("../../../../contents/sections/rows.spec")["default"]>;
