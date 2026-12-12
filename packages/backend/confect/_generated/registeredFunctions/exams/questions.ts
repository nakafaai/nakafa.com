import { ConvexFunctionDefinitions, RegisteredConvexFunction, type RegisteredFunctions } from "@confect/server";
import tableNames from "../../tableNames";
import groupLayer from "../../../exams/questions.impl";

const forward = <Ctx, Args, Returns>(handler: (ctx: Ctx, args: Args) => Promise<Returns>) => (ctx: Ctx, args: Args) => handler(ctx, args);

const definitions = ConvexFunctionDefinitions.buildForGroup<typeof import("../../../exams/questions.spec")["default"]>(tableNames, groupLayer);

/**
 * Registration tree consumed by the generated Convex entry point. Implement
 * handlers with `FunctionImpl.make` from `confect/_generated/server`. To invoke
 * a function, pass a leaf from `confect/_generated/refs` to a client or runner
 * rather than importing this tree.
 *
 * @internal
 */
export default {
["add"]: RegisteredConvexFunction.register({ ...definitions["add"], handler: forward(definitions["add"].handler) }),
["copy"]: RegisteredConvexFunction.register({ ...definitions["copy"], handler: forward(definitions["copy"].handler) }),
["remove"]: RegisteredConvexFunction.register({ ...definitions["remove"], handler: forward(definitions["remove"].handler) }),
["move"]: RegisteredConvexFunction.register({ ...definitions["move"], handler: forward(definitions["move"].handler) }),
["points"]: RegisteredConvexFunction.register({ ...definitions["points"], handler: forward(definitions["points"].handler) }),
["media"]: RegisteredConvexFunction.register({ ...definitions["media"], handler: forward(definitions["media"].handler) }),
["reading"]: RegisteredConvexFunction.register({ ...definitions["reading"], handler: forward(definitions["reading"].handler) }),
["scoring"]: RegisteredConvexFunction.register({ ...definitions["scoring"], handler: forward(definitions["scoring"].handler) }),
["answer"]: RegisteredConvexFunction.register({ ...definitions["answer"], handler: forward(definitions["answer"].handler) }),
["template"]: RegisteredConvexFunction.register({ ...definitions["template"], handler: forward(definitions["template"].handler) }),
} as RegisteredFunctions.FromGroupSpec<typeof import("../../../exams/questions.spec")["default"]>;
