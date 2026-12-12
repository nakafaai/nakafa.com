import { ConvexFunctionDefinitions, RegisteredConvexFunction, type RegisteredFunctions } from "@confect/server";
import tableNames from "../../tableNames";
import groupLayer from "../../../integrations/devices.impl";

const forward = <Ctx, Args, Returns>(handler: (ctx: Ctx, args: Args) => Promise<Returns>) => (ctx: Ctx, args: Args) => handler(ctx, args);

const definitions = ConvexFunctionDefinitions.buildForGroup<typeof import("../../../integrations/devices.spec")["default"]>(tableNames, groupLayer);

/**
 * Registration tree consumed by the generated Convex entry point. Implement
 * handlers with `FunctionImpl.make` from `confect/_generated/server`. To invoke
 * a function, pass a leaf from `confect/_generated/refs` to a client or runner
 * rather than importing this tree.
 *
 * @internal
 */
export default {
["start"]: RegisteredConvexFunction.register({ ...definitions["start"], handler: forward(definitions["start"].handler) }),
["poll"]: RegisteredConvexFunction.register({ ...definitions["poll"], handler: forward(definitions["poll"].handler) }),
["sweep"]: RegisteredConvexFunction.register({ ...definitions["sweep"], handler: forward(definitions["sweep"].handler) }),
["authorize"]: RegisteredConvexFunction.register({ ...definitions["authorize"], handler: forward(definitions["authorize"].handler) }),
["deny"]: RegisteredConvexFunction.register({ ...definitions["deny"], handler: forward(definitions["deny"].handler) }),
} as RegisteredFunctions.FromGroupSpec<typeof import("../../../integrations/devices.spec")["default"]>;
