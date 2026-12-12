import { ConvexFunctionDefinitions, RegisteredConvexFunction, type RegisteredFunctions } from "@confect/server";
import tableNames from "../../tableNames";
import groupLayer from "../../../users/mutations.impl";

const forward = <Ctx, Args, Returns>(handler: (ctx: Ctx, args: Args) => Promise<Returns>) => (ctx: Ctx, args: Args) => handler(ctx, args);

const definitions = ConvexFunctionDefinitions.buildForGroup<typeof import("../../../users/mutations.spec")["default"]>(tableNames, groupLayer);

/**
 * Registration tree consumed by the generated Convex entry point. Implement
 * handlers with `FunctionImpl.make` from `confect/_generated/server`. To invoke
 * a function, pass a leaf from `confect/_generated/refs` to a client or runner
 * rather than importing this tree.
 *
 * @internal
 */
export default {
["updateUserRole"]: RegisteredConvexFunction.register({ ...definitions["updateUserRole"], handler: forward(definitions["updateUserRole"].handler) }),
["updateUserName"]: RegisteredConvexFunction.register({ ...definitions["updateUserName"], handler: forward(definitions["updateUserName"].handler) }),
["updateUsername"]: RegisteredConvexFunction.register({ ...definitions["updateUsername"], handler: forward(definitions["updateUsername"].handler) }),
["updateBio"]: RegisteredConvexFunction.register({ ...definitions["updateBio"], handler: forward(definitions["updateBio"].handler) }),
["setMascot"]: RegisteredConvexFunction.register({ ...definitions["setMascot"], handler: forward(definitions["setMascot"].handler) }),
["setPicture"]: RegisteredConvexFunction.register({ ...definitions["setPicture"], handler: forward(definitions["setPicture"].handler) }),
} as RegisteredFunctions.FromGroupSpec<typeof import("../../../users/mutations.spec")["default"]>;
