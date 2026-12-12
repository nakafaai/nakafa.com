import {
  FunctionImpl,
  GroupImpl,
} from "@repo/backend/confect/_generated/server";
import { seedGuardianAccount } from "@repo/backend/confect/guardians/seed";
import spec from "@repo/backend/confect/guardians/seed.spec";
import { Layer } from "effect";

/** Implements the acceptance seed of `seed.spec.ts`. */
export default GroupImpl.make(spec).pipe(
  Layer.provide(FunctionImpl.make(spec, "account", seedGuardianAccount)),
  GroupImpl.finalize
);
