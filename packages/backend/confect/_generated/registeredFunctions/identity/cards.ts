import { ConvexFunctionDefinitions, RegisteredConvexFunction, type RegisteredFunctions } from "@confect/server";
import tableNames from "../../tableNames";
import groupLayer from "../../../identity/cards.impl";

const forward = <Ctx, Args, Returns>(handler: (ctx: Ctx, args: Args) => Promise<Returns>) => (ctx: Ctx, args: Args) => handler(ctx, args);

const definitions = ConvexFunctionDefinitions.buildForGroup<typeof import("../../../identity/cards.spec")["default"]>(tableNames, groupLayer);

/**
 * Registration tree consumed by the generated Convex entry point. Implement
 * handlers with `FunctionImpl.make` from `confect/_generated/server`. To invoke
 * a function, pass a leaf from `confect/_generated/refs` to a client or runner
 * rather than importing this tree.
 *
 * @internal
 */
export default {
["enroll"]: RegisteredConvexFunction.register({ ...definitions["enroll"], handler: forward(definitions["enroll"].handler) }),
["issue"]: RegisteredConvexFunction.register({ ...definitions["issue"], handler: forward(definitions["issue"].handler) }),
["reissue"]: RegisteredConvexFunction.register({ ...definitions["reissue"], handler: forward(definitions["reissue"].handler) }),
["print"]: RegisteredConvexFunction.register({ ...definitions["print"], handler: forward(definitions["print"].handler) }),
["redeem"]: RegisteredConvexFunction.register({ ...definitions["redeem"], handler: forward(definitions["redeem"].handler) }),
} as RegisteredFunctions.FromGroupSpec<typeof import("../../../identity/cards.spec")["default"]>;
