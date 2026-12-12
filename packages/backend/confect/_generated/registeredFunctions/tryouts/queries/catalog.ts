import { ConvexFunctionDefinitions, RegisteredConvexFunction, type RegisteredFunctions } from "@confect/server";
import tableNames from "../../../tableNames";
import groupLayer from "../../../../tryouts/queries/catalog.impl";

const forward = <Ctx, Args, Returns>(handler: (ctx: Ctx, args: Args) => Promise<Returns>) => (ctx: Ctx, args: Args) => handler(ctx, args);

const definitions = ConvexFunctionDefinitions.buildForGroup<typeof import("../../../../tryouts/queries/catalog.spec")["default"]>(tableNames, groupLayer);

/**
 * Registration tree consumed by the generated Convex entry point. Implement
 * handlers with `FunctionImpl.make` from `confect/_generated/server`. To invoke
 * a function, pass a leaf from `confect/_generated/refs` to a client or runner
 * rather than importing this tree.
 *
 * @internal
 */
export default {
["getMetadata"]: RegisteredConvexFunction.register({ ...definitions["getMetadata"], handler: forward(definitions["getMetadata"].handler) }),
["getLocalizedPath"]: RegisteredConvexFunction.register({ ...definitions["getLocalizedPath"], handler: forward(definitions["getLocalizedPath"].handler) }),
["getHubPage"]: RegisteredConvexFunction.register({ ...definitions["getHubPage"], handler: forward(definitions["getHubPage"].handler) }),
["getCountryPage"]: RegisteredConvexFunction.register({ ...definitions["getCountryPage"], handler: forward(definitions["getCountryPage"].handler) }),
["getExamPage"]: RegisteredConvexFunction.register({ ...definitions["getExamPage"], handler: forward(definitions["getExamPage"].handler) }),
["getGroupPage"]: RegisteredConvexFunction.register({ ...definitions["getGroupPage"], handler: forward(definitions["getGroupPage"].handler) }),
["getTrackPage"]: RegisteredConvexFunction.register({ ...definitions["getTrackPage"], handler: forward(definitions["getTrackPage"].handler) }),
["getSetPage"]: RegisteredConvexFunction.register({ ...definitions["getSetPage"], handler: forward(definitions["getSetPage"].handler) }),
["getSectionPage"]: RegisteredConvexFunction.register({ ...definitions["getSectionPage"], handler: forward(definitions["getSectionPage"].handler) }),
} as RegisteredFunctions.FromGroupSpec<typeof import("../../../../tryouts/queries/catalog.spec")["default"]>;
