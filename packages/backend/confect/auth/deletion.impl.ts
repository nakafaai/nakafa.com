import {
  FunctionImpl,
  GroupImpl,
} from "@repo/backend/confect/_generated/server";
import { deleteCurrentAccount } from "@repo/backend/confect/auth/deletion/request";
import spec from "@repo/backend/confect/auth/deletion.spec";
import atomic from "@repo/backend/confect/middleware/atomic.impl";
import session from "@repo/backend/confect/middleware/session.impl";
import { Layer } from "effect";

export default GroupImpl.make(spec).pipe(
  Layer.provide(FunctionImpl.make(spec, "deleteAccount", deleteCurrentAccount)),
  Layer.provide(session),
  Layer.provide(atomic),
  GroupImpl.finalize
);
