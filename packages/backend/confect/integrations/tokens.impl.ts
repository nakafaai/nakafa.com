import {
  FunctionImpl,
  GroupImpl,
} from "@repo/backend/confect/_generated/server";
import {
  checkAccessToken,
  issueAccessToken,
  sweepTokens,
} from "@repo/backend/confect/integrations/token";
import spec from "@repo/backend/confect/integrations/tokens.spec";
import { Layer } from "effect";

export default GroupImpl.make(spec).pipe(
  Layer.provide(FunctionImpl.make(spec, "issue", issueAccessToken)),
  Layer.provide(FunctionImpl.make(spec, "check", checkAccessToken)),
  Layer.provide(FunctionImpl.make(spec, "sweep", sweepTokens)),
  GroupImpl.finalize
);
