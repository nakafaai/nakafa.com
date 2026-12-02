// @vitest-environment node

import { describe, expect, it } from "@effect/vitest";
import type { Mammal } from "@repo/design-system/components/contents/biology/taxon/mammal";
import {
  joint,
  mammalForms,
} from "@repo/design-system/components/contents/biology/taxon/mammal";
import { fuseForms } from "@repo/design-system/components/three/organism/form";

/** Minimal quadruped definition for testing symmetry and limb normal orientation. */
const SAMPLE: Mammal = {
  belly: 0.05,
  coat: {
    ear: (_along, _around, color) => {
      color.setRGB(0.2, 0.2, 0.2);
    },
    fore: (_along, around, color) => {
      color.setRGB(around === 0 ? 1 : 0.3, 0.4, 0.2);
    },
    hind: (_along, _around, color) => {
      color.setRGB(0.5, 0.4, 0.3);
    },
    tail: (_along, _around, color) => {
      color.setRGB(0.4, 0.3, 0.2);
    },
    trunk: (_along, _around, color) => {
      color.setRGB(0.7, 0.5, 0.3);
    },
  },
  ear: {
    at: [0.3, 0.4, 0.04],
    chord: 0.05,
    span: 0.04,
    up: [0, 1, 0.3],
  },
  fore: [
    joint(0.15, 0.3, 0.05, 0, 0),
    joint(0.15, 0.2, 0.06, 0.04, 0.03),
    joint(0.15, 0.05, 0.06, 0.03, 0.03),
    joint(0.15, 0.01, 0.06, 0, 0),
  ],
  hind: [
    joint(-0.15, 0.3, 0.05, 0, 0),
    joint(-0.15, 0.2, 0.06, 0.05, 0.03),
    joint(-0.15, 0.05, 0.06, 0.03, 0.03),
    joint(-0.15, 0.01, 0.06, 0, 0),
  ],
  relief: () => 0,
  seed: 7,
  square: 2.1,
  tail: [
    joint(-0.25, 0.3, 0, 0.02, 0.02),
    joint(-0.35, 0.25, 0, 0.015, 0.015),
    joint(-0.4, 0.2, 0, 0, 0),
  ],
  trunk: [
    joint(-0.25, 0.3, 0, 0, 0),
    joint(-0.1, 0.3, 0, 0.08, 0.09),
    joint(0.15, 0.32, 0, 0.08, 0.09),
    joint(0.35, 0.36, 0, 0.05, 0.05),
    joint(0.4, 0.36, 0, 0, 0),
  ],
};

describe("mammalForms", () => {
  it("builds a complete 8-part quadruped whose left and right legs mirror across z = 0", () => {
    const parts = mammalForms(SAMPLE, 0.35);

    expect(parts).toHaveLength(8);
    const [trunk, leftFore, rightFore, leftHind, rightHind] = parts;
    expect(trunk?.position.length).toBeGreaterThan(0);

    const meanZ = (positions: Float32Array) => {
      let sum = 0;
      const count = positions.length / 3;
      for (let i = 0; i < count; i += 1) {
        sum += positions[i * 3 + 2] ?? 0;
      }
      return sum / count;
    };

    expect(meanZ(leftFore.position)).toBeGreaterThan(0.04);
    expect(meanZ(rightFore.position)).toBeCloseTo(-meanZ(leftFore.position), 3);
    expect(meanZ(rightHind.position)).toBeCloseTo(-meanZ(leftHind.position), 3);

    const fused = fuseForms(parts);
    expect(fused.getAttribute("position").count).toBeGreaterThan(100);
    fused.dispose();
  });
});
