import { ConvexFunctionDefinitions, RegisteredConvexFunction, type RegisteredFunctions } from "@confect/server";
import tableNames from "../../tableNames";
import groupLayer from "../../../guardians/requests.impl";

const forward = <Ctx, Args, Returns>(handler: (ctx: Ctx, args: Args) => Promise<Returns>) => (ctx: Ctx, args: Args) => handler(ctx, args);

const definitions = ConvexFunctionDefinitions.buildForGroup<typeof import("../../../guardians/requests.spec")["default"]>(tableNames, groupLayer);

/**
 * Registration tree consumed by the generated Convex entry point. Implement
 * handlers with `FunctionImpl.make` from `confect/_generated/server`. To invoke
 * a function, pass a leaf from `confect/_generated/refs` to a client or runner
 * rather than importing this tree.
 *
 * @internal
 */
export default {
["ask"]: RegisteredConvexFunction.register({ ...definitions["ask"], handler: forward(definitions["ask"].handler) }),
["ofLink"]: RegisteredConvexFunction.register({ ...definitions["ofLink"], handler: forward(definitions["ofLink"].handler) }),
["waiting"]: RegisteredConvexFunction.register({ ...definitions["waiting"], handler: forward(definitions["waiting"].handler) }),
["answer"]: RegisteredConvexFunction.register({ ...definitions["answer"], handler: forward(definitions["answer"].handler) }),
} as RegisteredFunctions.FromGroupSpec<typeof import("../../../guardians/requests.spec")["default"]>;
