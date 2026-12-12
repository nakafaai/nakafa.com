import { ConvexFunctionDefinitions, RegisteredConvexFunction, type RegisteredFunctions } from "@confect/server";
import tableNames from "../../tableNames";
import groupLayer from "../../../comments/queries.impl";

const forward = <Ctx, Args, Returns>(handler: (ctx: Ctx, args: Args) => Promise<Returns>) => (ctx: Ctx, args: Args) => handler(ctx, args);

const definitions = ConvexFunctionDefinitions.buildForGroup<typeof import("../../../comments/queries.spec")["default"]>(tableNames, groupLayer);

/**
 * Registration tree consumed by the generated Convex entry point. Implement
 * handlers with `FunctionImpl.make` from `confect/_generated/server`. To invoke
 * a function, pass a leaf from `confect/_generated/refs` to a client or runner
 * rather than importing this tree.
 *
 * @internal
 */
export default {
["getComment"]: RegisteredConvexFunction.register({ ...definitions["getComment"], handler: forward(definitions["getComment"].handler) }),
["getCommentPlace"]: RegisteredConvexFunction.register({ ...definitions["getCommentPlace"], handler: forward(definitions["getCommentPlace"].handler) }),
["getCommentsBySlug"]: RegisteredConvexFunction.register({ ...definitions["getCommentsBySlug"], handler: forward(definitions["getCommentsBySlug"].handler) }),
["getCommentCount"]: RegisteredConvexFunction.register({ ...definitions["getCommentCount"], handler: forward(definitions["getCommentCount"].handler) }),
["getCommentReplies"]: RegisteredConvexFunction.register({ ...definitions["getCommentReplies"], handler: forward(definitions["getCommentReplies"].handler) }),
["getCommentsByUserId"]: RegisteredConvexFunction.register({ ...definitions["getCommentsByUserId"], handler: forward(definitions["getCommentsByUserId"].handler) }),
} as RegisteredFunctions.FromGroupSpec<typeof import("../../../comments/queries.spec")["default"]>;
