import {
  FunctionImpl,
  GroupImpl,
} from "@repo/backend/confect/_generated/server";
import {
  cleanupDeletedUserAnalytics,
  cleanupDeletedUserBilling,
  cleanupDeletedUserData,
} from "@repo/backend/confect/auth/deletion/cleanup";
import spec from "@repo/backend/confect/auth/deletion/cleanup.spec";
import { Layer } from "effect";
export default GroupImpl.make(spec).pipe(
  Layer.provide(
    FunctionImpl.make(
      spec,
      "cleanupDeletedUserAnalytics",
      cleanupDeletedUserAnalytics
    )
  ),
  Layer.provide(
    FunctionImpl.make(
      spec,
      "cleanupDeletedUserBilling",
      cleanupDeletedUserBilling
    )
  ),
  Layer.provide(
    FunctionImpl.make(spec, "cleanupDeletedUserData", cleanupDeletedUserData)
  ),
  GroupImpl.finalize
);
