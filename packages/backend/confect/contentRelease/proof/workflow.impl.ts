import {
  FunctionImpl,
  GroupImpl,
} from "@repo/backend/confect/_generated/server";
import { verifyRelease } from "@repo/backend/confect/contentRelease/proof/workflow";
import spec from "@repo/backend/confect/contentRelease/proof/workflow.spec";
import { Layer } from "effect";
export default GroupImpl.make(spec).pipe(
  Layer.provide(FunctionImpl.make(spec, "verifyRelease", verifyRelease)),
  GroupImpl.finalize
);
