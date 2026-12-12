import {
  FunctionImpl,
  GroupImpl,
} from "@repo/backend/confect/_generated/server";
import {
  seedAccountProfile,
  seedPasswordAccount,
} from "@repo/backend/confect/acceptance/account";
import spec from "@repo/backend/confect/acceptance/accounts.spec";
import { Layer } from "effect";

/** Implements the acceptance seed of `accounts.spec.ts`. */
export default GroupImpl.make(spec).pipe(
  Layer.provide(FunctionImpl.make(spec, "create", seedPasswordAccount)),
  Layer.provide(FunctionImpl.make(spec, "profile", seedAccountProfile)),
  GroupImpl.finalize
);
