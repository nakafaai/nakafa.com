import { ConvexFunctionDefinitions, RegisteredConvexFunction, type RegisteredFunctions } from "@confect/server";
import tableNames from "../../tableNames";
import groupLayer from "../../../comments/mutations.impl";

const forward = <Ctx, Args, Returns>(handler: (ctx: Ctx, args: Args) => Promise<Returns>) => (ctx: Ctx, args: Args) => handler(ctx, args);

const definitions = ConvexFunctionDefinitions.buildForGroup<typeof import("../../../comments/mutations.spec")["default"]>(tableNames, groupLayer);

/**
 * Registration tree consumed by the generated Convex entry point. Implement
 * handlers with `FunctionImpl.make` from `confect/_generated/server`. To invoke
 * a function, pass a leaf from `confect/_generated/refs` to a client or runner
 * rather than importing this tree.
 *
 * @internal
 */
export default {
["addComment"]: RegisteredConvexFunction.register({ ...definitions["addComment"], handler: forward(definitions["addComment"].handler) }),
["editComment"]: RegisteredConvexFunction.register({ ...definitions["editComment"], handler: forward(definitions["editComment"].handler) }),
["likeComment"]: RegisteredConvexFunction.register({ ...definitions["likeComment"], handler: forward(definitions["likeComment"].handler) }),
["unlikeComment"]: RegisteredConvexFunction.register({ ...definitions["unlikeComment"], handler: forward(definitions["unlikeComment"].handler) }),
["reportComment"]: RegisteredConvexFunction.register({ ...definitions["reportComment"], handler: forward(definitions["reportComment"].handler) }),
["deleteComment"]: RegisteredConvexFunction.register({ ...definitions["deleteComment"], handler: forward(definitions["deleteComment"].handler) }),
} as RegisteredFunctions.FromGroupSpec<typeof import("../../../comments/mutations.spec")["default"]>;
