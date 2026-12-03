import { describe, expect, it } from "@effect/vitest";
import {
  peaMesh,
  peaReach,
  valveMesh,
  valvePlace,
} from "@repo/design-system/components/three/flora/pod";
import { Array as Arr } from "effect";
import { Vector3 } from "three";

describe("pea pod", () => {
  const pea = { radius: 0.04, rows: 18, seed: 5, wrinkled: false };
  const valve = {
    bow: 0.035,
    depth: 0.045,
    length: 0.42,
    rows: 18,
    seats: [0.27, 0.48, 0.69],
    width: 0.135,
  };

  it("dents the coat at the scar and wrinkles it when the seed dries", () => {
    const scar = peaReach(pea, 0.25, 0.5);
    expect(scar).toBeLessThan(peaReach(pea, 0.75, 0.5));
    expect(peaReach(pea, 0.02, 0.5)).toBeCloseTo(peaReach(pea, 1.02, 0.5), 12);
    expect(peaMesh({ ...pea, wrinkled: true }).positions).not.toEqual(
      peaMesh(pea).positions
    );
  });

  it("winds the seed coat to face outward", () => {
    const mesh = peaMesh(pea);
    const columns = pea.rows * 2;
    expect(mesh.positions).toHaveLength((pea.rows + 1) * (columns + 1) * 3);
    expect(mesh.uvs).toHaveLength((pea.rows + 1) * (columns + 1) * 2);
    expect(mesh.indices).toHaveLength(pea.rows * columns * 6);
    const [a, b, c] = Arr.take(Arr.drop(mesh.indices, 6 * columns * 8), 3);
    const base = new Vector3().fromArray(mesh.positions, Number(a) * 3);
    const across = new Vector3()
      .fromArray(mesh.positions, Number(b) * 3)
      .sub(base);
    const up = new Vector3().fromArray(mesh.positions, Number(c) * 3).sub(base);
    expect(across.cross(up).dot(base)).toBeGreaterThan(0);
  });

  it("deepens the valve under a seed and gives both sutures finite normals", () => {
    const seat = valvePlace(valve, 0.48, 0);
    expect(seat[1]).toBeLessThan(
      valvePlace({ ...valve, seats: [] }, 0.48, 0)[1]
    );
    expect(valvePlace(valve, 0.48, -1)[2]).toBeCloseTo(
      -valvePlace(valve, 0.48, 1)[2]
    );
    const mesh = valveMesh(valve);
    const columns = Math.round(valve.rows / 3);
    expect(mesh.positions).toHaveLength((valve.rows + 1) * (columns + 1) * 3);
    expect(mesh.indices).toHaveLength(valve.rows * columns * 6);
    for (const [x, y, z] of Arr.chunksOf(mesh.normals, 3)) {
      expect(Math.hypot(Number(x), Number(y), Number(z))).toBeCloseTo(1);
    }
  });
});
