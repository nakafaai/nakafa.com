import {
  FunctionImpl,
  GroupImpl,
} from "@repo/backend/confect/_generated/server";
import { answerTurn } from "@repo/backend/confect/nina/answer";
import spec from "@repo/backend/confect/nina/documents.spec";
import { Layer } from "effect";

const run = FunctionImpl.make(spec, "run", answerTurn);

export default GroupImpl.make(spec).pipe(
  Layer.provide(run),
  GroupImpl.finalize
);
