import { ConvexFunctionDefinitions, RegisteredConvexFunction, type RegisteredFunctions } from "@confect/server";
import tableNames from "../../tableNames";
import groupLayer from "../../../billing/contracts.impl";

const forward = <Ctx, Args, Returns>(handler: (ctx: Ctx, args: Args) => Promise<Returns>) => (ctx: Ctx, args: Args) => handler(ctx, args);

const definitions = ConvexFunctionDefinitions.buildForGroup<typeof import("../../../billing/contracts.spec")["default"]>(tableNames, groupLayer);

/**
 * Registration tree consumed by the generated Convex entry point. Implement
 * handlers with `FunctionImpl.make` from `confect/_generated/server`. To invoke
 * a function, pass a leaf from `confect/_generated/refs` to a client or runner
 * rather than importing this tree.
 *
 * @internal
 */
export default {
["recordSchoolContract"]: RegisteredConvexFunction.register({ ...definitions["recordSchoolContract"], handler: forward(definitions["recordSchoolContract"].handler) }),
["recordSchoolPilot"]: RegisteredConvexFunction.register({ ...definitions["recordSchoolPilot"], handler: forward(definitions["recordSchoolPilot"].handler) }),
["issueContractInvoice"]: RegisteredConvexFunction.register({ ...definitions["issueContractInvoice"], handler: forward(definitions["issueContractInvoice"].handler) }),
["recordInvoiceTransfer"]: RegisteredConvexFunction.register({ ...definitions["recordInvoiceTransfer"], handler: forward(definitions["recordInvoiceTransfer"].handler) }),
} as RegisteredFunctions.FromGroupSpec<typeof import("../../../billing/contracts.spec")["default"]>;
