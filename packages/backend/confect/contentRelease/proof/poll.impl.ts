import {
  FunctionImpl,
  GroupImpl,
} from "@repo/backend/confect/_generated/server";
import {
  ProofPollCoordinatorLive,
  ProofPollStatusLive,
  pollProgram,
  pollStatusProgram,
} from "@repo/backend/confect/contentRelease/proof/poll";
import spec from "@repo/backend/confect/contentRelease/proof/poll.spec";
import { Effect, Layer } from "effect";

const poll = FunctionImpl.make(
  spec,
  "poll",
  Effect.fn("contentRelease.proof.poll.poll")(function* (args) {
    return yield* pollProgram(args.manifestHash, args.releaseId).pipe(
      Effect.provide(ProofPollCoordinatorLive)
    );
  })
);
const status = FunctionImpl.make(
  spec,
  "status",
  Effect.fn("contentRelease.proof.poll.status")(function* (args) {
    return yield* pollStatusProgram(args.manifestHash, args.releaseId).pipe(
      Effect.provide(ProofPollStatusLive)
    );
  })
);
export default GroupImpl.make(spec).pipe(
  Layer.provide(poll),
  Layer.provide(status),
  GroupImpl.finalize
);
