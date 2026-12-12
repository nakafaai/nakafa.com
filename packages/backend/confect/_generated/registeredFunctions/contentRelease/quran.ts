import { ConvexFunctionDefinitions, RegisteredConvexFunction, type RegisteredFunctions } from "@confect/server";
import tableNames from "../../tableNames";
import groupLayer from "../../../contentRelease/quran.impl";

const forward = <Ctx, Args, Returns>(handler: (ctx: Ctx, args: Args) => Promise<Returns>) => (ctx: Ctx, args: Args) => handler(ctx, args);

const definitions = ConvexFunctionDefinitions.buildForGroup<typeof import("../../../contentRelease/quran.spec")["default"]>(tableNames, groupLayer);

/**
 * Registration tree consumed by the generated Convex entry point. Implement
 * handlers with `FunctionImpl.make` from `confect/_generated/server`. To invoke
 * a function, pass a leaf from `confect/_generated/refs` to a client or runner
 * rather than importing this tree.
 *
 * @internal
 */
export default {
["attribution"]: RegisteredConvexFunction.register({ ...definitions["attribution"], handler: forward(definitions["attribution"].handler) }),
["surahs"]: RegisteredConvexFunction.register({ ...definitions["surahs"], handler: forward(definitions["surahs"].handler) }),
["prose"]: RegisteredConvexFunction.register({ ...definitions["prose"], handler: forward(definitions["prose"].handler) }),
["page"]: RegisteredConvexFunction.register({ ...definitions["page"], handler: forward(definitions["page"].handler) }),
["tafsir"]: RegisteredConvexFunction.register({ ...definitions["tafsir"], handler: forward(definitions["tafsir"].handler) }),
["passage"]: RegisteredConvexFunction.register({ ...definitions["passage"], handler: forward(definitions["passage"].handler) }),
} as RegisteredFunctions.FromGroupSpec<typeof import("../../../contentRelease/quran.spec")["default"]>;
