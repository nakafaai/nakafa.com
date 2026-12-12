import {
  armOf,
  BODY,
  legOf,
} from "@repo/design-system/components/three/person/body";
import { Figure } from "@repo/design-system/components/three/person/lathe";
import { Array as Arr } from "effect";

/** Both legs and both arms of a student standing still. */
const LIMBS = Arr.flatMap([1, -1], (side) =>
  Arr.appendAll(legOf(side), armOf(side))
);

/**
 * A secondary-school student standing upright at real size, in metres:
 * facing +x with the origin on the ground between the soles, arms at the
 * sides, in a white uniform shirt, grey trousers and black shoes.
 */
export function Standing() {
  return <Figure limbs={LIMBS} turned={BODY} />;
}
