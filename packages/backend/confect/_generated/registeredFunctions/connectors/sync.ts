import { ConvexFunctionDefinitions, RegisteredConvexFunction, type RegisteredFunctions } from "@confect/server";
import tableNames from "../../tableNames";
import groupLayer from "../../../connectors/sync.impl";

const forward = <Ctx, Args, Returns>(handler: (ctx: Ctx, args: Args) => Promise<Returns>) => (ctx: Ctx, args: Args) => handler(ctx, args);

const definitions = ConvexFunctionDefinitions.buildForGroup<typeof import("../../../connectors/sync.spec")["default"]>(tableNames, groupLayer);

/**
 * Registration tree consumed by the generated Convex entry point. Implement
 * handlers with `FunctionImpl.make` from `confect/_generated/server`. To invoke
 * a function, pass a leaf from `confect/_generated/refs` to a client or runner
 * rather than importing this tree.
 *
 * @internal
 */
export default {
["sweep"]: RegisteredConvexFunction.register({ ...definitions["sweep"], handler: forward(definitions["sweep"].handler) }),
["target"]: RegisteredConvexFunction.register({ ...definitions["target"], handler: forward(definitions["target"].handler) }),
["run"]: RegisteredConvexFunction.register({ ...definitions["run"], handler: forward(definitions["run"].handler) }),
["storeEvents"]: RegisteredConvexFunction.register({ ...definitions["storeEvents"], handler: forward(definitions["storeEvents"].handler) }),
["settle"]: RegisteredConvexFunction.register({ ...definitions["settle"], handler: forward(definitions["settle"].handler) }),
["reconnect"]: RegisteredConvexFunction.register({ ...definitions["reconnect"], handler: forward(definitions["reconnect"].handler) }),
["revocable"]: RegisteredConvexFunction.register({ ...definitions["revocable"], handler: forward(definitions["revocable"].handler) }),
["revoke"]: RegisteredConvexFunction.register({ ...definitions["revoke"], handler: forward(definitions["revoke"].handler) }),
["destroy"]: RegisteredConvexFunction.register({ ...definitions["destroy"], handler: forward(definitions["destroy"].handler) }),
} as RegisteredFunctions.FromGroupSpec<typeof import("../../../connectors/sync.spec")["default"]>;
