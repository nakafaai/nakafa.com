import { ConvexFunctionDefinitions, RegisteredConvexFunction, type RegisteredFunctions } from "@confect/server";
import tableNames from "../../tableNames";
import groupLayer from "../../../connectors/connections.impl";

const forward = <Ctx, Args, Returns>(handler: (ctx: Ctx, args: Args) => Promise<Returns>) => (ctx: Ctx, args: Args) => handler(ctx, args);

const definitions = ConvexFunctionDefinitions.buildForGroup<typeof import("../../../connectors/connections.spec")["default"]>(tableNames, groupLayer);

/**
 * Registration tree consumed by the generated Convex entry point. Implement
 * handlers with `FunctionImpl.make` from `confect/_generated/server`. To invoke
 * a function, pass a leaf from `confect/_generated/refs` to a client or runner
 * rather than importing this tree.
 *
 * @internal
 */
export default {
["listSchool"]: RegisteredConvexFunction.register({ ...definitions["listSchool"], handler: forward(definitions["listSchool"].handler) }),
["listOwn"]: RegisteredConvexFunction.register({ ...definitions["listOwn"], handler: forward(definitions["listOwn"].handler) }),
["disconnectSchool"]: RegisteredConvexFunction.register({ ...definitions["disconnectSchool"], handler: forward(definitions["disconnectSchool"].handler) }),
["disconnectOwn"]: RegisteredConvexFunction.register({ ...definitions["disconnectOwn"], handler: forward(definitions["disconnectOwn"].handler) }),
} as RegisteredFunctions.FromGroupSpec<typeof import("../../../connectors/connections.spec")["default"]>;
