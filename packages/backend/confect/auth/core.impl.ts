import {
  FunctionImpl,
  GroupImpl,
} from "@repo/backend/confect/_generated/server";
import {
  completeSignInWithGoogle,
  isAuthenticated,
  refreshSession,
  signInWithUsernamePassword,
  signOut,
  startSignInWithGoogle,
} from "@repo/backend/confect/auth/core";
import spec from "@repo/backend/confect/auth/core.spec";
import { Layer } from "effect";

export default GroupImpl.make(spec).pipe(
  Layer.provide(FunctionImpl.make(spec, "signOut", signOut)),
  Layer.provide(FunctionImpl.make(spec, "refreshSession", refreshSession)),
  Layer.provide(FunctionImpl.make(spec, "isAuthenticated", isAuthenticated)),
  Layer.provide(
    FunctionImpl.make(spec, "startSignInWithGoogle", startSignInWithGoogle)
  ),
  Layer.provide(
    FunctionImpl.make(
      spec,
      "completeSignInWithGoogle",
      completeSignInWithGoogle
    )
  ),
  Layer.provide(
    FunctionImpl.make(
      spec,
      "signInWithUsernamePassword",
      signInWithUsernamePassword
    )
  ),
  GroupImpl.finalize
);
