import { expect, it } from "@effect/vitest";
import type {
  CapabilityArtifactSchema,
  CapabilityOutcomeSchema,
} from "@repo/backend/client/nina/capability";
import { settleOutcome } from "@repo/backend/confect/nina/capability/outcome";
import {
  MEMORY_CAPABILITY,
  NAKAFA_CAPABILITY,
} from "@repo/backend/confect/nina/capability/spec";
import {
  done,
  loading,
  lost,
  verified,
} from "@repo/backend/test/nina/artifact";

type Outcome = typeof CapabilityOutcomeSchema.Type | undefined;

/** A case of a run that gathered cards: the outcome it stated, and the one stored. */
type WithCards = [
  name: string,
  cards: (typeof CapabilityArtifactSchema.Type)[],
  reported: Outcome,
  stored: Outcome,
];

/** A case of a run that gathered no card, of the capability it ran. */
type WithoutCards = [
  name: string,
  reported: Outcome,
  capability: string,
  stored: Outcome,
];

const settledWithCards: WithCards[] = [
  [
    "a failed run that loaded nothing stays failed",
    [loading],
    "failed",
    "failed",
  ],
  [
    "a failed run never contradicts loaded sources",
    [done],
    "failed",
    "partial",
  ],
  [
    "a failed run never contradicts a verified calculation",
    [verified],
    "failed",
    "partial",
  ],
  [
    "a run that lost a card beside a loaded one is partial",
    [done, lost],
    undefined,
    "partial",
  ],
  [
    "a run that lost a card beside a verified calculation is partial",
    [verified, lost],
    undefined,
    "partial",
  ],
  [
    "a run that only lost cards is failed, whatever prose it returned",
    [lost],
    undefined,
    "failed",
  ],
  [
    "a run with every card loaded reports no outcome",
    [done, verified],
    undefined,
    undefined,
  ],
  [
    "an empty run that lost a card beside a settled one is partial",
    [done, lost],
    "empty",
    "partial",
  ],
  ["an empty run stays empty beside settled cards", [done], "empty", "empty"],
  [
    "a denied run stays denied whatever its cards",
    [done, lost],
    "denied",
    "denied",
  ],
  ["a stated outcome survives lost evidence", [lost], "empty", "empty"],
];

it.each(settledWithCards)(
  "settles the stored outcome: %s",
  (_name, cards, reported, stored) => {
    expect(settleOutcome(reported, cards, NAKAFA_CAPABILITY)).toBe(stored);
  }
);

it.each<WithoutCards>([
  [
    "a run with no card and no stated outcome found nothing",
    undefined,
    NAKAFA_CAPABILITY,
    "empty",
  ],
  [
    "a text-only run with no card is not empty: its answer is the text",
    undefined,
    MEMORY_CAPABILITY,
    undefined,
  ],
  [
    "a stated outcome is kept when there is no card",
    "failed",
    NAKAFA_CAPABILITY,
    "failed",
  ],
  [
    "a stated outcome is kept when a text-only run has no card",
    "limit",
    MEMORY_CAPABILITY,
    "limit",
  ],
])("settles a run with no card: %s", (_name, reported, capability, stored) => {
  expect(settleOutcome(reported, [], capability)).toBe(stored);
});

it("keeps a card that is still loading from making a run empty", () => {
  expect(
    settleOutcome(undefined, [loading], NAKAFA_CAPABILITY)
  ).toBeUndefined();
});
