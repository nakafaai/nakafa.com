import {
  FunctionImpl,
  GroupImpl,
} from "@repo/backend/confect/_generated/server";
import { signInSchoolLogin } from "@repo/backend/confect/auth/school";
import spec from "@repo/backend/confect/auth/school.spec";
import { Layer } from "effect";

export default GroupImpl.make(spec).pipe(
  Layer.provide(FunctionImpl.make(spec, "signIn", signInSchoolLogin)),
  GroupImpl.finalize
);
