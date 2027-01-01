import { fractalAt } from "@repo/design-system/components/three/field/noise";
import { faces } from "@repo/design-system/components/three/organism/budget";
import type { Form } from "@repo/design-system/components/three/organism/form";
import { attachForm } from "@repo/design-system/components/three/organism/form";
import type {
  Loft,
  Station,
} from "@repo/design-system/components/three/organism/loft";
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
 * A barn owl's wing on its `upper` side: golden buff washed with grey and
 * flecked pale over the coverts, the flight feathers faintly barred and
 * darkening toward the tip, and white below.
 */
function wing(upper: (around: number) => boolean): Loft["paint"] {
  return (along, around, color) => {
    if (!upper(around)) {
      color.copy(WHITE);
      return;
    }
    const outer = Math.min(1, Math.max(0, (along - 0.45) * 4));
    const bars = outer * Math.max(0, Math.cos(along * 2 * Math.PI * 9)) ** 6;
    const wash = fractalAt(along, around, 12, 6, 313, 3);
    const fleck = fractalAt(along, around, 60, 30, 317, 2) > 0.72 ? 0.5 : 0;
    color
      .copy(GOLD)
      .lerp(GREY, 0.55 * wash * (1 - along * 0.6))
      .lerp(WHITE, fleck * (1 - along))
      .lerp(BAR, bars * 0.3)
      .lerp(BAR, Math.max(0, along - 0.85) * 2.4);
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

/** A barn owl's wing: 42 cm from root to tip, 25 cm deep, 2.4 cm thick at its root, its tip swept 3 cm back. */
const WING = { chord: 0.25, span: 0.42, sweep: 0.03, thick: 0.024 } as const;

/**
 * One wing as a thin foil along x with its leading edge towards y, ready for
 * `attachForm`: broad and nearly even for most of its length, as an owl's
 * wing is, rounding off to a blunt tip, where a fin tapers to a point.
 */
function owlWing(paint: Loft["paint"], along: number, around: number): Form {
  const stations = Arr.makeBy(11, (step): Station => {
    const out = step / 10;
    const round =
      out < 0.55
        ? 1 - 0.08 * out
        : 0.956 * Math.sqrt(Math.max(0, 1 - ((out - 0.55) / 0.45) ** 2));
    return {
      centre: [WING.span * out, -WING.sweep * out ** 1.6, 0],
      tall: (WING.chord / 2) * round,
      wide: (WING.thick / 2) * (1 - 0.7 * out) * Math.min(1, round * 3),
    };
  });
  return loftBody({
    along,
    around,
    belly: 0,
    lump: 0,
    paint,
    relief: () => 0,
    seed: 1,
    square: 2,
    stations,
    up: [0, 1, 0],
  });
}

/**
 * A barn owl (Tyto alba) gliding with its wings spread, head towards +x and
 * back up, in metres: a body about 34 cm long and wings about 95 cm from tip
 * to tip, broad and rounded, golden buff above and white below.
 */
export function owlForms(detail: number): readonly Form[] {
  const along = faces(24, detail);
  const around = faces(24, detail);
  const left = owlWing(
    wing((turn) => Math.sin(turn * 2 * Math.PI) > 0),
    along,
    around
  );
  const right = owlWing(
    wing((turn) => Math.sin(turn * 2 * Math.PI) < 0),
    along,
    around
  );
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
