import { ConvexFunctionDefinitions, RegisteredConvexFunction, type RegisteredFunctions } from "@confect/server";
import tableNames from "../../tableNames";
import groupLayer from "../../../chats/queries.impl";

const forward = <Ctx, Args, Returns>(handler: (ctx: Ctx, args: Args) => Promise<Returns>) => (ctx: Ctx, args: Args) => handler(ctx, args);

const definitions = ConvexFunctionDefinitions.buildForGroup<typeof import("../../../chats/queries.spec")["default"]>(tableNames, groupLayer);

/**
 * Registration tree consumed by the generated Convex entry point. Implement
 * handlers with `FunctionImpl.make` from `confect/_generated/server`. To invoke
 * a function, pass a leaf from `confect/_generated/refs` to a client or runner
 * rather than importing this tree.
 *
 * @internal
 */
export default {
["getOwnChats"]: RegisteredConvexFunction.register({ ...definitions["getOwnChats"], handler: forward(definitions["getOwnChats"].handler) }),
["getChatTitle"]: RegisteredConvexFunction.register({ ...definitions["getChatTitle"], handler: forward(definitions["getChatTitle"].handler) }),
["getShareToken"]: RegisteredConvexFunction.register({ ...definitions["getShareToken"], handler: forward(definitions["getShareToken"].handler) }),
} as RegisteredFunctions.FromGroupSpec<typeof import("../../../chats/queries.spec")["default"]>;
