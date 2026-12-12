import { ConvexFunctionDefinitions, RegisteredConvexFunction, type RegisteredFunctions } from "@confect/server";
import tableNames from "../../tableNames";
import groupLayer from "../../../connectors/classroom.impl";

const forward = <Ctx, Args, Returns>(handler: (ctx: Ctx, args: Args) => Promise<Returns>) => (ctx: Ctx, args: Args) => handler(ctx, args);

const definitions = ConvexFunctionDefinitions.buildForGroup<typeof import("../../../connectors/classroom.spec")["default"]>(tableNames, groupLayer);

/**
 * Registration tree consumed by the generated Convex entry point. Implement
 * handlers with `FunctionImpl.make` from `confect/_generated/server`. To invoke
 * a function, pass a leaf from `confect/_generated/refs` to a client or runner
 * rather than importing this tree.
 *
 * @internal
 */
export default {
["canImport"]: RegisteredConvexFunction.register({ ...definitions["canImport"], handler: forward(definitions["canImport"].handler) }),
["preview"]: RegisteredConvexFunction.register({ ...definitions["preview"], handler: forward(definitions["preview"].handler) }),
["importRoster"]: RegisteredConvexFunction.register({ ...definitions["importRoster"], handler: forward(definitions["importRoster"].handler) }),
["place"]: RegisteredConvexFunction.register({ ...definitions["place"], handler: forward(definitions["place"].handler) }),
["link"]: RegisteredConvexFunction.register({ ...definitions["link"], handler: forward(definitions["link"].handler) }),
["target"]: RegisteredConvexFunction.register({ ...definitions["target"], handler: forward(definitions["target"].handler) }),
["links"]: RegisteredConvexFunction.register({ ...definitions["links"], handler: forward(definitions["links"].handler) }),
["storeWork"]: RegisteredConvexFunction.register({ ...definitions["storeWork"], handler: forward(definitions["storeWork"].handler) }),
} as RegisteredFunctions.FromGroupSpec<typeof import("../../../connectors/classroom.spec")["default"]>;
