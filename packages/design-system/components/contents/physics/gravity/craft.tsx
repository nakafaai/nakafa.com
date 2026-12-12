import { Satellite } from "@repo/design-system/components/three/habitat/satellite";

/** The satellite's engine part is drawn 1.14 units from its engine to the tip of its solar wing. */
const PART_LENGTH = 1.14;

/**
 * Turns the satellite so its instrument deck faces the middle of what it
 * orbits. The part draws its deck tilted toward its own lower left, so this
 * turn about its long axis brings it round to face inward.
 */
const NADIR_TURN = -0.83;

/**
 * A satellite drawn `length` long, from its engine to the tip of its solar
 * wing, turned so its deck faces the middle of its orbit when the group
 * that holds it is turned `angle` about the vertical at the place on a
 * horizontal circle `angle` counterclockwise from the +x side. A real satellite is a few metres long, far too small to see beside
 * a planet, so a lab draws it as a marker that keeps its true form.
 */
export function Craft({ length }: { readonly length: number }) {
  return (
    <group rotation={[0, 0, NADIR_TURN]} scale={length / PART_LENGTH}>
      <Satellite />
    </group>
  );
}
