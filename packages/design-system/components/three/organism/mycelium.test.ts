import { describe, expect, it } from "@effect/vitest";
import {
  stalkMatrices,
  veilSurface,
} from "@repo/design-system/components/three/organism/mycelium";
import { Matrix4, Vector3 } from "three";

describe("stalkMatrices", () => {
  it("places stems from foot to tip and scales ripe sporangia slightly larger than young ones", () => {
    const { ripe, stems, young } = stalkMatrices(
      [
        { appears: 18, foot: [1, 1.5, -2], height: 2, lean: [0, 0] },
        { appears: 22, foot: [-3, 0.2, 4], height: 1.5, lean: [0.2, -0.1] },
      ],
      0.028,
      0.2
    );

    expect(stems).toHaveLength(32);
    expect(young).toHaveLength(32);
    expect(ripe).toHaveLength(32);

    const stem0 = new Matrix4().fromArray(stems, 0);
    const tip0 = new Vector3(0, 0.5, 0).applyMatrix4(stem0);
    const head0 = new Matrix4().fromArray(young, 0);
    const headCenter = new Vector3(0, 0, 0).applyMatrix4(head0);
    expect(tip0.y).toBeCloseTo(3.5, 5);
    expect(headCenter.y).toBeCloseTo(3.5, 5);

    const ripe0 = new Matrix4().fromArray(ripe, 0);
    expect(ripe0.determinant()).toBeGreaterThan(head0.determinant());
  });
});

describe("veilSurface", () => {
  it("drapes above the substrate relief and feathers alpha to zero at the outer rim", () => {
    const surface = veilSurface(32, 0.5, (x, z) =>
      Math.hypot(x, z) < 3 ? 1.5 : 0
    );
    const steps = 48;
    const stride = steps + 1;
    const centre = (steps / 2) * stride + steps / 2;

    expect(surface.position[centre * 3 + 1]).toBeGreaterThan(1.6);
    expect(surface.color[centre * 4 + 3]).toBeGreaterThan(0.3);
    expect(surface.color[3]).toBeCloseTo(0, 5);
    expect(surface.normal[centre * 3 + 1]).toBeGreaterThan(0.5);
  });
});
