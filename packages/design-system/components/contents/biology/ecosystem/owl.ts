import { fractalAt } from "@repo/design-system/components/three/field/noise";
import { faces } from "@repo/design-system/components/three/organism/budget";
import type { Form } from "@repo/design-system/components/three/organism/form";
import { attachForm } from "@repo/design-system/components/three/organism/form";
import type { Loft } from "@repo/design-system/components/three/organism/loft";
import {
  dorsal,
  finBody,
  loftBody,
} from "@repo/design-system/components/three/organism/loft";
import { ECOLOGY_COLORS } from "@repo/design-system/lib/material/ecology";
import { Array as Arr } from "effect";
import { Color } from "three";

const GOLD = new Color(ECOLOGY_COLORS.owlWing);
const BAR = new Color(ECOLOGY_COLORS.owlWingTip);
const GREY = new Color(ECOLOGY_COLORS.owlGrey);
const WHITE = new Color(ECOLOGY_COLORS.owlFace);

/**
 * A barn owl's back and head: golden buff washed with grey and flecked with
 * fine pale spots above, white below, and the pale heart-shaped face at the
 * front of its round head.
 */
const trunk: Loft["paint"] = (along, around, color) => {
  const back = Math.min(1, Math.max(0, dorsal(around) * 2 - 0.6));
  const wash = fractalAt(along, around, 18, 10, 307, 3);
  const fleck = fractalAt(along, around, 70, 40, 311, 2) > 0.74 ? 0.6 : 0;
  const face = along > 0.8 && dorsal(around) < 0.75 ? 1 : 0;
  color
    .copy(WHITE)
    .lerp(GOLD, back)
    .lerp(GREY, back * 0.45 * wash)
    .lerp(WHITE, back * fleck)
    .lerp(WHITE, face * 0.9);
};

/**
 * A barn owl's wing on its `upper` side: golden buff over grey near the body,
 * the flight feathers barred dark toward the tip, and white below.
 */
function wing(upper: (around: number) => boolean): Loft["paint"] {
  return (along, around, color) => {
    if (!upper(around)) {
      color.copy(WHITE);
      return;
    }
    const bars = along > 0.45 && Math.cos(along * 2 * Math.PI * 9) > 0.55;
    const wash = fractalAt(along, around, 12, 6, 313, 3);
    color
      .copy(GOLD)
      .lerp(GREY, 0.5 * wash * (1 - along))
      .lerp(BAR, bars ? 0.75 : 0)
      .lerp(BAR, along > 0.9 ? 0.5 : 0);
  };
}

/** The tail: a short fan of buff feathers with dark bars. */
const tail: Loft["paint"] = (along, around, color) => {
  const bars = Math.cos(along * 2 * Math.PI * 4) > 0.6;
  color
    .copy(Math.sin(around * 2 * Math.PI) > 0 ? GOLD : WHITE)
    .lerp(BAR, bars ? 0.6 : 0);
};

/** The sections of the trunk from the root of the tail to the face, in metres. */
const TRUNK = [
  [-0.15, 0, 0],
  [-0.14, 0.022, 0.03],
  [-0.08, 0.04, 0.055],
  [-0.01, 0.045, 0.062],
  [0.05, 0.042, 0.057],
  [0.085, 0.045, 0.05],
  [0.12, 0.047, 0.054],
  [0.15, 0.04, 0.048],
  [0.17, 0, 0],
] as const;

/**
 * A barn owl (Tyto alba) gliding with its wings spread, head towards +x and
 * back up, in metres: a body about 34 cm long and wings about 95 cm from tip
 * to tip, broad and rounded, golden buff above and white below.
 */
export function owlForms(detail: number): readonly Form[] {
  const along = faces(24, detail);
  const around = faces(24, detail);
  const left = finBody({
    along,
    around,
    chord: 0.27,
    paint: wing((turn) => Math.sin(turn * 2 * Math.PI) > 0),
    span: 0.42,
    sweep: 0.03,
    thick: 0.024,
  });
  const right = finBody({
    along,
    around,
    chord: 0.27,
    paint: wing((turn) => Math.sin(turn * 2 * Math.PI) < 0),
    span: 0.42,
    sweep: 0.03,
    thick: 0.024,
  });
  const fan = finBody({
    along: faces(12, detail),
    around: faces(16, detail),
    chord: 0.09,
    paint: tail,
    span: 0.11,
    sweep: 0,
    thick: 0.014,
  });
  return [
    loftBody({
      along: faces(96, detail),
      around: faces(64, detail),
      belly: 0.1,
      lump: 0.04,
      paint: trunk,
      relief: () => 0,
      seed: 307,
      square: 2,
      stations: Arr.map(TRUNK, ([x, wide, tall]) => ({
        centre: [x, 0, 0] as const,
        tall,
        wide,
      })),
      up: [0, 1, 0],
    }),
    attachForm(left, [0.03, 0.01, 0.035], [0, 0.06, 1], [1, 0, 0]),
    attachForm(right, [0.03, 0.01, -0.035], [0, 0.06, -1], [1, 0, 0]),
    attachForm(fan, [-0.13, 0, 0], [-1, 0, 0], [0, 0, 1]),
  ];
}
