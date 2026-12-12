import {
  FunctionImpl,
  GroupImpl,
} from "@repo/backend/confect/_generated/server";
import {
  admitGoogleSignIn,
  createGoogleAccount,
  refuseSchoolSignUp,
} from "@repo/backend/confect/auth/account";
import spec from "@repo/backend/confect/auth/account.spec";
import { Layer } from "effect";

export default GroupImpl.make(spec).pipe(
  Layer.provide(FunctionImpl.make(spec, "createGoogle", createGoogleAccount)),
  Layer.provide(FunctionImpl.make(spec, "signInGoogle", admitGoogleSignIn)),
  Layer.provide(FunctionImpl.make(spec, "createSchool", refuseSchoolSignUp)),
  GroupImpl.finalize
);
