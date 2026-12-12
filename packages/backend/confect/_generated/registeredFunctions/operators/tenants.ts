import { ConvexFunctionDefinitions, RegisteredConvexFunction, type RegisteredFunctions } from "@confect/server";
import tableNames from "../../tableNames";
import groupLayer from "../../../operators/tenants.impl";

const forward = <Ctx, Args, Returns>(handler: (ctx: Ctx, args: Args) => Promise<Returns>) => (ctx: Ctx, args: Args) => handler(ctx, args);

const definitions = ConvexFunctionDefinitions.buildForGroup<typeof import("../../../operators/tenants.spec")["default"]>(tableNames, groupLayer);

/**
 * Registration tree consumed by the generated Convex entry point. Implement
 * handlers with `FunctionImpl.make` from `confect/_generated/server`. To invoke
 * a function, pass a leaf from `confect/_generated/refs` to a client or runner
 * rather than importing this tree.
 *
 * @internal
 */
export default {
["open"]: RegisteredConvexFunction.register({ ...definitions["open"], handler: forward(definitions["open"].handler) }),
["suspend"]: RegisteredConvexFunction.register({ ...definitions["suspend"], handler: forward(definitions["suspend"].handler) }),
["reactivate"]: RegisteredConvexFunction.register({ ...definitions["reactivate"], handler: forward(definitions["reactivate"].handler) }),
["replaceOwner"]: RegisteredConvexFunction.register({ ...definitions["replaceOwner"], handler: forward(definitions["replaceOwner"].handler) }),
["list"]: RegisteredConvexFunction.register({ ...definitions["list"], handler: forward(definitions["list"].handler) }),
} as RegisteredFunctions.FromGroupSpec<typeof import("../../../operators/tenants.spec")["default"]>;
