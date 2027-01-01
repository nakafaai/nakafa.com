import type { Mammal } from "@repo/design-system/components/contents/biology/taxon/mammal";
import {
  joint,
  mammalForms,
} from "@repo/design-system/components/contents/biology/taxon/mammal";
import { fractalAt } from "@repo/design-system/components/three/field/noise";
import type { Form } from "@repo/design-system/components/three/organism/form";
import type { Loft } from "@repo/design-system/components/three/organism/loft";
import { dorsal } from "@repo/design-system/components/three/organism/loft";
import { ECOLOGY_COLORS } from "@repo/design-system/lib/material/ecology";
import { Color } from "three";

const COAT = new Color(ECOLOGY_COLORS.fur);
const GRIZZLE = new Color(ECOLOGY_COLORS.leafLitterDark);
const BELLY = new Color(ECOLOGY_COLORS.owlBack);
const SKIN = new Color(ECOLOGY_COLORS.ratSkin);
const TAIL = new Color(ECOLOGY_COLORS.hairBlack);

/**
 * A rice-field rat's coat on its trunk, neck and head: grizzled brown above,
 * where dark guard hairs tick the fur, paler grey-buff below, and a pink
 * nose.
 */
const trunk: Loft["paint"] = (along, around, color) => {
  const back = Math.min(1, Math.max(0, dorsal(around) * 1.8 - 0.4));
  const ticked = fractalAt(along, around, 40, 18, 211, 3);
  color
    .copy(BELLY)
    .lerp(COAT, back)
    .lerp(GRIZZLE, back * 0.55 * ticked)
    .lerp(SKIN, along > 0.97 ? 0.85 : 0);
};

/** A rat's leg: furred like its flank to the wrist, its bare feet pink. */
const leg: Loft["paint"] = (along, _around, color) => {
  color
    .copy(COAT)
    .lerp(BELLY, 0.3)
    .lerp(SKIN, along > 0.62 ? 0.9 : 0);
};

/** A rat's tail: dark and scaly, ringed faintly along its length. */
const tail: Loft["paint"] = (along, _around, color) => {
  const ring = 0.85 + 0.15 * Math.cos(along * 2 * Math.PI * 60);
  color.copy(TAIL).lerp(SKIN, 0.18).multiplyScalar(ring);
};

/** A rat's ear: thin, rounded and nearly bare, pink with a darker rim. */
const ear: Loft["paint"] = (along, _around, color) => {
  color.copy(SKIN).lerp(GRIZZLE, along > 0.8 ? 0.4 : 0);
};

/**
 * A rice-field rat (Rattus argentiventer) on all fours, nose towards +x, in
 * metres: about 18 cm from nose to rump, 5 cm high at its back, with a
 * scaly tail as long again that curls along the ground behind it.
 */
const RAT: Mammal = {
  belly: 0.12,
  coat: { ear, fore: leg, hind: leg, tail, trunk },
  ear: {
    at: [0.066, 0.052, 0.011],
    chord: 0.016,
    span: 0.014,
    up: [-0.25, 1, 0.55],
  },
  fore: [
    joint(0.03, 0.03, 0.01, 0, 0),
    joint(0.03, 0.027, 0.015, 0.013, 0.009),
    joint(0.032, 0.016, 0.019, 0.008, 0.006),
    joint(0.036, 0.006, 0.02, 0.0055, 0.005),
    joint(0.043, 0.0025, 0.021, 0.006, 0.006),
    joint(0.05, 0.002, 0.021, 0, 0),
  ],
  hind: [
    joint(-0.055, 0.034, 0.01, 0, 0),
    joint(-0.055, 0.029, 0.017, 0.022, 0.013),
    joint(-0.05, 0.016, 0.021, 0.014, 0.01),
    joint(-0.064, 0.006, 0.022, 0.007, 0.006),
    joint(-0.046, 0.0025, 0.022, 0.008, 0.007),
    joint(-0.03, 0.002, 0.022, 0, 0),
  ],
  relief: () => 0,
  seed: 211,
  square: 2.05,
  tail: [
    joint(-0.09, 0.03, 0, 0.0065, 0.0065),
    joint(-0.12, 0.016, 0, 0.0055, 0.0055),
    joint(-0.16, 0.006, 0.012, 0.0045, 0.0045),
    joint(-0.21, 0.004, 0.028, 0.0035, 0.0035),
    joint(-0.25, 0.0035, 0.032, 0.0025, 0.0025),
    joint(-0.27, 0.0035, 0.03, 0, 0),
  ],
  trunk: [
    joint(-0.096, 0.033, 0, 0, 0),
    joint(-0.089, 0.034, 0, 0.022, 0.024),
    joint(-0.06, 0.04, 0, 0.034, 0.034),
    joint(-0.02, 0.042, 0, 0.033, 0.033),
    joint(0.02, 0.04, 0, 0.029, 0.03),
    joint(0.045, 0.04, 0, 0.023, 0.025),
    joint(0.068, 0.04, 0, 0.021, 0.021),
    joint(0.09, 0.034, 0, 0.013, 0.014),
    joint(0.104, 0.03, 0, 0.006, 0.006),
    joint(0.109, 0.029, 0, 0, 0),
  ],
};

/** The rice-field rat's whole body at a level of detail. */
export function ratForms(detail: number): readonly Form[] {
  return mammalForms(RAT, detail);
}
