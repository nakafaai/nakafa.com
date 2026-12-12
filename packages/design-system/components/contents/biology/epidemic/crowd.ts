import type {
  Day,
  Measures,
} from "@repo/design-system/components/contents/biology/epidemic/spread";
import {
  crowdOf,
  immuneShare,
  nextInfected,
  WalkerSchema,
} from "@repo/design-system/components/contents/biology/epidemic/spread";
import { Array as Arr, Option, Schema } from "effect";

/** The states a person can be in, as the shirt they wear shows. */
const ShirtSchema = Schema.Literals([
  "susceptible",
  "infected",
  "recovered",
  "immune",
]);
export type Shirt = typeof ShirtSchema.Type;

/**
 * Everyone in the square on one day: where each walks, who is infected now,
 * who has recovered, who a vaccine made immune, and the order in which the
 * infected caught the virus, so the longest infected recover first.
 */
const CrowdSchema = Schema.Struct({
  immune: Schema.Array(Schema.Boolean),
  infected: Schema.Array(Schema.Boolean),
  order: Schema.Array(Schema.Int),
  recovered: Schema.Array(Schema.Boolean),
  walkers: Schema.Array(WalkerSchema),
});
type Crowd = typeof CrowdSchema.Type;

/**
 * The square on the first day: `people` walkers, the share the `measures`
 * keep at home staying there, the vaccinated share immune, and one person
 * out in the square infected.
 */
export function startCrowd(measures: Measures, people: number): Crowd {
  const walkers = crowdOf(people, measures.distancing);
  const protectedCount = Math.round(immuneShare(measures) * people);
  const immune = Arr.map(
    walkers,
    (_, index) => index >= people - protectedCount
  );
  const seed = Option.getOrElse(
    Arr.findFirstIndex(
      walkers,
      (walker, index) => !walker.home && immune[index] !== true
    ),
    () => 0
  );
  return {
    immune,
    infected: Arr.map(walkers, (_, index) => index === seed),
    order: [seed],
    recovered: Arr.map(walkers, () => false),
    walkers,
  };
}

/**
 * The crowd once the outbreak's `sample` day has come: the people nearest a
 * case catch the virus until as many have ever been infected as the SIR
 * curves say, and the longest infected recover until as many have
 * recovered.
 */
export function spreadTo(crowd: Crowd, sample: Day, people: number): Crowd {
  const startImmune = Arr.length(Arr.filter(crowd.immune, Boolean));
  const everTarget =
    Math.round((1 - sample.susceptible) * people) - startImmune;
  const recoveredTarget = Math.round(sample.recovered * people) - startImmune;
  const susceptible = Arr.map(
    crowd.walkers,
    (_, index) =>
      crowd.infected[index] !== true &&
      crowd.recovered[index] !== true &&
      crowd.immune[index] !== true
  );
  const fresh = nextInfected(
    crowd.walkers,
    crowd.infected,
    susceptible,
    everTarget - crowd.order.length
  );
  const order = Arr.appendAll(crowd.order, fresh);
  const healed = Arr.take(order, Math.max(0, recoveredTarget));
  const recovered = Arr.map(crowd.walkers, (_, index) =>
    Arr.contains(healed, index)
  );
  const infected = Arr.map(
    crowd.infected,
    (value, index) =>
      (value || Arr.contains(fresh, index)) && recovered[index] !== true
  );
  return { ...crowd, infected, order, recovered };
}

/** The shirt person `index` wears: an infection shows first, then recovery, then a vaccine. */
export function shirtOf(crowd: Crowd, index: number): Shirt {
  if (crowd.infected[index] === true) {
    return "infected";
  }
  if (crowd.recovered[index] === true) {
    return "recovered";
  }
  return crowd.immune[index] === true ? "immune" : "susceptible";
}
