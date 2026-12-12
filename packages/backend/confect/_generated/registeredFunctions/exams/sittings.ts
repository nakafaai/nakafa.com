import { ConvexFunctionDefinitions, RegisteredConvexFunction, type RegisteredFunctions } from "@confect/server";
import tableNames from "../../tableNames";
import groupLayer from "../../../exams/sittings.impl";

const forward = <Ctx, Args, Returns>(handler: (ctx: Ctx, args: Args) => Promise<Returns>) => (ctx: Ctx, args: Args) => handler(ctx, args);

const definitions = ConvexFunctionDefinitions.buildForGroup<typeof import("../../../exams/sittings.spec")["default"]>(tableNames, groupLayer);

/**
 * Registration tree consumed by the generated Convex entry point. Implement
 * handlers with `FunctionImpl.make` from `confect/_generated/server`. To invoke
 * a function, pass a leaf from `confect/_generated/refs` to a client or runner
 * rather than importing this tree.
 *
 * @internal
 */
export default {
["enter"]: RegisteredConvexFunction.register({ ...definitions["enter"], handler: forward(definitions["enter"].handler) }),
["signal"]: RegisteredConvexFunction.register({ ...definitions["signal"], handler: forward(definitions["signal"].handler) }),
["mine"]: RegisteredConvexFunction.register({ ...definitions["mine"], handler: forward(definitions["mine"].handler) }),
["dashboard"]: RegisteredConvexFunction.register({ ...definitions["dashboard"], handler: forward(definitions["dashboard"].handler) }),
["lastAnswer"]: RegisteredConvexFunction.register({ ...definitions["lastAnswer"], handler: forward(definitions["lastAnswer"].handler) }),
["expected"]: RegisteredConvexFunction.register({ ...definitions["expected"], handler: forward(definitions["expected"].handler) }),
["lock"]: RegisteredConvexFunction.register({ ...definitions["lock"], handler: forward(definitions["lock"].handler) }),
["unlock"]: RegisteredConvexFunction.register({ ...definitions["unlock"], handler: forward(definitions["unlock"].handler) }),
["addMinutes"]: RegisteredConvexFunction.register({ ...definitions["addMinutes"], handler: forward(definitions["addMinutes"].handler) }),
["allowDevice"]: RegisteredConvexFunction.register({ ...definitions["allowDevice"], handler: forward(definitions["allowDevice"].handler) }),
["changeToken"]: RegisteredConvexFunction.register({ ...definitions["changeToken"], handler: forward(definitions["changeToken"].handler) }),
["close"]: RegisteredConvexFunction.register({ ...definitions["close"], handler: forward(definitions["close"].handler) }),
["cancel"]: RegisteredConvexFunction.register({ ...definitions["cancel"], handler: forward(definitions["cancel"].handler) }),
["reschedule"]: RegisteredConvexFunction.register({ ...definitions["reschedule"], handler: forward(definitions["reschedule"].handler) }),
["student"]: RegisteredConvexFunction.register({ ...definitions["student"], handler: forward(definitions["student"].handler) }),
["signals"]: RegisteredConvexFunction.register({ ...definitions["signals"], handler: forward(definitions["signals"].handler) }),
["paper"]: RegisteredConvexFunction.register({ ...definitions["paper"], handler: forward(definitions["paper"].handler) }),
["saved"]: RegisteredConvexFunction.register({ ...definitions["saved"], handler: forward(definitions["saved"].handler) }),
["prompt"]: RegisteredConvexFunction.register({ ...definitions["prompt"], handler: forward(definitions["prompt"].handler) }),
["images"]: RegisteredConvexFunction.register({ ...definitions["images"], handler: forward(definitions["images"].handler) }),
["answer"]: RegisteredConvexFunction.register({ ...definitions["answer"], handler: forward(definitions["answer"].handler) }),
["flag"]: RegisteredConvexFunction.register({ ...definitions["flag"], handler: forward(definitions["flag"].handler) }),
["finish"]: RegisteredConvexFunction.register({ ...definitions["finish"], handler: forward(definitions["finish"].handler) }),
} as RegisteredFunctions.FromGroupSpec<typeof import("../../../exams/sittings.spec")["default"]>;
