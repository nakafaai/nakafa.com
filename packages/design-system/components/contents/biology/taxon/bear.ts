import type { Mammal } from "@repo/design-system/components/contents/biology/taxon/mammal";
import {
  joint,
  mammalForms,
} from "@repo/design-system/components/contents/biology/taxon/mammal";
import { fractalAt } from "@repo/design-system/components/three/field/noise";
import type { Form } from "@repo/design-system/components/three/organism/form";
import type { Loft } from "@repo/design-system/components/three/organism/loft";
import { dorsal } from "@repo/design-system/components/three/organism/loft";
import { CLASSIFICATION_COLORS } from "@repo/design-system/lib/material/classification";
import { Color } from "three";

const COAT = new Color(CLASSIFICATION_COLORS.bearCoat);
const MUZZLE = new Color(CLASSIFICATION_COLORS.bearMuzzle);
const CHEST = new Color(CLASSIFICATION_COLORS.bearChest);
const NOSE = new Color(CLASSIFICATION_COLORS.noseDark);

/**
 * A sun bear's coat on its trunk, neck and head: short, sleek and black,
 * with the pale muzzle that reaches above the eyes and the ochre crescent
 * on its chest that the species is named for.
 */
const trunk: Loft["paint"] = (along, around, color) => {
  const under = Math.abs(around - 0.5);
  const sheen = fractalAt(along, around, 40, 14, 167, 3);
  const crescent = under < 0.26 && Math.abs(along - 0.56 - 0.3 * under) < 0.028;
  const muzzle = Math.min(1, Math.max(0, (along - 0.85) * 24));
  color
    .copy(COAT)
    .multiplyScalar(0.8 + 0.45 * sheen)
    .lerp(CHEST, crescent ? 0.94 : 0)
    .lerp(MUZZLE, muzzle * 0.88)
    .lerp(NOSE, along > 0.965 && dorsal(around) > 0.3 ? 0.95 : 0);
};

/** A sun bear's leg: black to its bare, pale-clawed paw. */
const leg: Loft["paint"] = (along, around, color) => {
  color
    .copy(COAT)
    .multiplyScalar(0.8 + 0.45 * fractalAt(along, around, 20, 10, 169, 3))
    .lerp(MUZZLE, along > 0.92 ? 0.55 : 0);
};

/** A sun bear's ear and its stub of a tail: black like the rest of it. */
const plain: Loft["paint"] = (_along, _around, color) => {
  color.copy(COAT);
};

/**
 * A sun bear (Helarctos malayanus): the smallest bear, stocky and
 * short-coated, with a broad flat head, a short rounded muzzle, small round
 * ears set low, a loose-skinned neck and sturdy forelegs over long claws.
 */
const BEAR: Mammal = {
  belly: 0.05,
  coat: { ear: plain, fore: leg, hind: leg, tail: plain, trunk },
  ear: {
    at: [0.278, 0.412, 0.068],
    chord: 0.046,
    span: 0.032,
    up: [-0.08, 1, 0.55],
  },
  fore: [
    joint(0.148, 0.345, 0.035, 0, 0),
    joint(0.145, 0.318, 0.058, 0.064, 0.032),
    joint(0.14, 0.245, 0.068, 0.078, 0.042),
    joint(0.132, 0.145, 0.074, 0.052, 0.04),
    joint(0.14, 0.065, 0.072, 0.044, 0.038),
    joint(0.152, 0.03, 0.068, 0.046, 0.04),
    joint(0.198, 0.018, 0.064, 0.035, 0.04),
    joint(0.222, 0.013, 0.062, 0, 0),
  ],
  hind: [
    joint(-0.19, 0.355, 0.035, 0, 0),
    joint(-0.195, 0.326, 0.06, 0.072, 0.034),
    joint(-0.2, 0.248, 0.072, 0.092, 0.046),
    joint(-0.185, 0.148, 0.076, 0.058, 0.044),
    joint(-0.212, 0.065, 0.076, 0.044, 0.038),
    joint(-0.198, 0.03, 0.076, 0.048, 0.042),
    joint(-0.15, 0.018, 0.076, 0.035, 0.04),
    joint(-0.126, 0.013, 0.076, 0, 0),
  ],
  relief: (along) =>
    along > 0.56 && along < 0.68
      ? 0.02 * Math.sin((along - 0.56) * 2 * Math.PI * 28)
      : 0,
  seed: 171,
  square: 2.25,
  tail: [
    joint(-0.29, 0.31, 0, 0.022, 0.022),
    joint(-0.325, 0.28, 0, 0.017, 0.017),
    joint(-0.335, 0.262, 0, 0, 0),
  ],
  trunk: [
    joint(-0.31, 0.31, 0, 0, 0),
    joint(-0.295, 0.31, 0, 0.07, 0.08),
    joint(-0.21, 0.32, 0, 0.112, 0.128),
    joint(-0.09, 0.312, 0, 0.118, 0.134),
    joint(0.03, 0.3, 0, 0.118, 0.136),
    joint(0.13, 0.305, 0, 0.112, 0.13),
    joint(0.205, 0.328, 0, 0.092, 0.104),
    joint(0.265, 0.344, 0, 0.088, 0.088),
    joint(0.31, 0.34, 0, 0.082, 0.076),
    joint(0.352, 0.324, 0, 0.062, 0.058),
    joint(0.388, 0.314, 0, 0.048, 0.046),
    joint(0.412, 0.308, 0, 0.034, 0.032),
    joint(0.422, 0.306, 0, 0, 0),
  ],
};

/** The sun bear's whole body at a level of detail. */
export function bearForms(detail: number): readonly Form[] {
  return mammalForms(BEAR, detail);
}
