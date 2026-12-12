import { skin } from "@repo/design-system/components/three/energy/skin";
import { Schema } from "effect";

/**
 * The airframe of a narrow-body airliner, as its maker lofts it, in metres
 * and facing +x, its up +y and its right wing toward +z: a fuselage of
 * round frames whose tail sweeps up into a cone and whose nose rounds off,
 * and wings, tailplane and fin that are each a tapered, swept aerofoil
 * lofted from root to tip. The measures are those of the commonest
 * airliner of its class: 37.6 m long, 3.96 m across the fuselage.
 */
export const AIRLINER = { length: 37.6, radius: 1.98 } as const;

/** Where along the fuselage the tail cone ends and the nose begins, from tail to nose. */
const TAIL = 0.3;
const NOSE = 0.87;

/** How far the tail cone's axis rises and the nose's falls, in fuselage radii. */
const UPSWEEP = 0.72;
const DROOP = 0.18;

/** How narrow the tail cone ends, in fuselage radii, round the exhaust of the auxiliary power unit. */
const TAIL_TIP = 0.09;

/** How many frames the fuselage is lofted over, and how many faces go round each. */
const FRAMES = 64;
const AROUND = 40;

/** How many sections an aerofoil is lofted over, from root to tip. */
const SECTIONS = 24;

/** Where the rounding of an aerofoil's tip starts, as a share of its span. */
const TIP_START = 0.96;

/**
 * One lifting surface from root to tip: its root and tip chords and its
 * span, in metres; the sweep of its quarter-chord line and its dihedral, in
 * degrees; its thickness and camber, in chords.
 */
export const PlanSchema = Schema.Struct({
  camber: Schema.Finite,
  dihedral: Schema.Finite,
  root: Schema.Finite,
  span: Schema.Finite,
  sweep: Schema.Finite,
  thickness: Schema.Finite,
  tip: Schema.Finite,
});
type Plan = typeof PlanSchema.Type;

/** A smooth rise from 0 to 1 while `share` goes from 0 to 1. */
function eased(share: number) {
  const held = Math.min(1, Math.max(0, share));
  return held * held * (3 - 2 * held);
}

/**
 * The fuselage's radius and the height of its axis at a share `along` it,
 * from the tail to the nose, in metres.
 */
export function frameAt(along: number) {
  if (along < TAIL) {
    const share = along / TAIL;
    return {
      axis: AIRLINER.radius * UPSWEEP * (1 - share) ** 2,
      radius:
        AIRLINER.radius * (TAIL_TIP + (1 - TAIL_TIP) * eased(share ** 0.8)),
    };
  }
  if (along > NOSE) {
    const share = (along - NOSE) / (1 - NOSE);
    return {
      axis: -AIRLINER.radius * DROOP * share * share,
      radius: AIRLINER.radius * Math.sqrt(Math.max(0, 1 - share * share)),
    };
  }
  return { axis: 0, radius: AIRLINER.radius };
}

/**
 * A point of the fuselage's skin: `along` it from the tail to the nose and
 * `round` its frame from the crown, down its left side and up its right.
 */
export function fuselagePoint(along: number, round: number) {
  const { axis, radius } = frameAt(along);
  const turn = round * 2 * Math.PI;
  return [
    (along - 0.5) * AIRLINER.length,
    axis + radius * Math.cos(turn),
    radius * Math.sin(turn),
  ] as const;
}

/** Half the aerofoil's thickness at a share `across` its chord, in chords: the NACA four-digit form. */
function halfThickness(across: number, thickness: number) {
  return (
    5 *
    thickness *
    (0.2969 * Math.sqrt(across) -
      0.126 * across -
      0.3516 * across ** 2 +
      0.2843 * across ** 3 -
      0.1036 * across ** 4)
  );
}

/**
 * A point of a lifting surface's skin, its root's quarter chord at the
 * origin and its span toward +z: `along` the span from root to tip and
 * `round` the section from the trailing edge, under the lower face, round
 * the leading edge and back over the upper face. The tip rounds off to a
 * closed edge.
 */
export function aerofoilPoint(plan: Plan, along: number, round: number) {
  const chord = plan.root + (plan.tip - plan.root) * along;
  const reach = along * plan.span;
  const quarter = -reach * Math.tan((plan.sweep * Math.PI) / 180);
  const rise = reach * Math.tan((plan.dihedral * Math.PI) / 180);
  const turn = round * 2 * Math.PI;
  const across = 0.5 * (1 + Math.cos(turn));
  const tip = Math.max(0, along - TIP_START) / (1 - TIP_START);
  const thick =
    halfThickness(across, plan.thickness) * Math.sqrt(1 - tip * tip);
  return [
    quarter + chord * (0.25 - across),
    rise +
      chord *
        (4 * plan.camber * across * (1 - across) -
          Math.sign(Math.sin(turn)) * thick),
    reach,
  ] as const;
}

/** The fuselage as a mesh, its middle at the origin. */
export function fuselageGeometry() {
  return skin(FRAMES, AROUND, fuselagePoint);
}

/**
 * A lifting surface as a mesh, toward +z for `side` 1 and mirrored toward
 * -z for `side` -1, its faces looking outward either way.
 */
export function aerofoilGeometry(plan: Plan, side: 1 | -1) {
  return skin(SECTIONS, AROUND, (along, round) => {
    const [x, y, z] = aerofoilPoint(
      plan,
      along,
      side === 1 ? round : 1 - round
    );
    return [x, y, z * side];
  });
}
