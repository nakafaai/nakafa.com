import { ConvexFunctionDefinitions, RegisteredConvexFunction, type RegisteredFunctions } from "@confect/server";
import tableNames from "../../tableNames";
import groupLayer from "../../../contentRelease/material.impl";

const forward = <Ctx, Args, Returns>(handler: (ctx: Ctx, args: Args) => Promise<Returns>) => (ctx: Ctx, args: Args) => handler(ctx, args);

const definitions = ConvexFunctionDefinitions.buildForGroup<typeof import("../../../contentRelease/material.spec")["default"]>(tableNames, groupLayer);

/**
 * Registration tree consumed by the generated Convex entry point. Implement
 * handlers with `FunctionImpl.make` from `confect/_generated/server`. To invoke
 * a function, pass a leaf from `confect/_generated/refs` to a client or runner
 * rather than importing this tree.
 *
 * @internal
 */
export default {
["lesson"]: RegisteredConvexFunction.register({ ...definitions["lesson"], handler: forward(definitions["lesson"].handler) }),
["navigation"]: RegisteredConvexFunction.register({ ...definitions["navigation"], handler: forward(definitions["navigation"].handler) }),
["bucket"]: RegisteredConvexFunction.register({ ...definitions["bucket"], handler: forward(definitions["bucket"].handler) }),
["latest"]: RegisteredConvexFunction.register({ ...definitions["latest"], handler: forward(definitions["latest"].handler) }),
["publication"]: RegisteredConvexFunction.register({ ...definitions["publication"], handler: forward(definitions["publication"].handler) }),
["sitemapBuckets"]: RegisteredConvexFunction.register({ ...definitions["sitemapBuckets"], handler: forward(definitions["sitemapBuckets"].handler) }),
["sitemapPage"]: RegisteredConvexFunction.register({ ...definitions["sitemapPage"], handler: forward(definitions["sitemapPage"].handler) }),
} as RegisteredFunctions.FromGroupSpec<typeof import("../../../contentRelease/material.spec")["default"]>;
