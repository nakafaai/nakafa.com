import { describe, expect, it } from "@effect/vitest";
import {
  edgeAt,
  faceMesh,
  recessAt,
  topAt,
  topMesh,
} from "@repo/design-system/components/three/habitat/crag";
import { Array as Arr } from "effect";

const CRAG = {
  along: 160,
  back: 140,
  bay: 0,
  foot: 6,
  height: 15,
  seed: 5,
} as const;

/** Every third number of a flat list, from `offset`: one axis of its points. */
function axis(values: readonly number[], offset: number) {
  return Arr.filter(values, (_, index) => index % 3 === offset);
}

describe("edgeAt", () => {
  it("keeps the edge on x = 0 beside the lab and bends it further along the coast", () => {
    const near = Arr.makeBy(21, (step) => edgeAt(CRAG, step - 10));
    const far = Arr.makeBy(60, (step) => edgeAt(CRAG, 40 + step * 2));

    expect(Math.max(...Arr.map(near, Math.abs))).toBe(0);
    expect(Math.max(...Arr.map(far, Math.abs))).toBeGreaterThan(1);
    expect(Math.max(...Arr.map(far, Math.abs))).toBeLessThanOrEqual(12);
  });
});

describe("edgeAt, round a bay", () => {
  it("curves the coast out to sea toward its ends", () => {
    const bay = { ...CRAG, bay: 120 };

    expect(edgeAt(bay, 0)).toBe(0);
    expect(edgeAt(bay, -150) - edgeAt(CRAG, -150)).toBeGreaterThan(100);
  });
});

describe("recessAt", () => {
  it("cuts the face back but never out past its edge, and not at all at the lip", () => {
    const cuts = Arr.flatMap(Arr.range(0, 30), (row) =>
      Arr.makeBy(40, (column) =>
        recessAt(CRAG, column * 4 - 80, -CRAG.foot + row * 0.7)
      )
    );

    expect(Math.min(...cuts)).toBeGreaterThanOrEqual(0);
    expect(Math.max(...cuts)).toBeGreaterThan(0.5);
    expect(recessAt(CRAG, 3, CRAG.height)).toBe(0);
  });

  it("cuts its deepest notch where the waves break", () => {
    const notch = Arr.makeBy(40, (step) => recessAt(CRAG, step * 3, 0.6));
    const middle = Arr.makeBy(40, (step) => recessAt(CRAG, step * 3, 8));
    const mean = (values: readonly number[]) =>
      Arr.reduce(values, 0, (sum, value) => sum + value) / values.length;

    expect(mean(notch)).toBeGreaterThan(mean(middle) + 0.5);
  });
});

describe("topAt", () => {
  it("stands level with the edge at the edge and rolls further inland", () => {
    const inland = Arr.makeBy(40, (step) => topAt(CRAG, step * 5, 100));

    expect(topAt(CRAG, 0, 0)).toBe(CRAG.height);
    expect(topAt(CRAG, 0, 2)).toBe(CRAG.height);
    expect(Math.max(...inland) - Math.min(...inland)).toBeGreaterThan(0.5);
  });
});

describe("faceMesh", () => {
  it("runs from under the sea to the edge, never past the edge, and faces the sea", () => {
    const face = faceMesh(CRAG, 12, 30);
    const heights = axis(face.positions, 1);
    const normals = axis(face.normals, 0);
    const near = Arr.filter(
      Arr.zip(axis(face.positions, 0), axis(face.positions, 2)),
      ([, z]) => Math.abs(z) <= 10
    );

    expect(face.positions).toHaveLength(13 * 31 * 3);
    expect(face.uvs).toHaveLength(13 * 31 * 2);
    expect(face.indices).toHaveLength(12 * 30 * 6);
    expect(Math.min(...heights)).toBe(-CRAG.foot);
    expect(Math.max(...heights)).toBe(CRAG.height);
    expect(Math.max(...Arr.map(near, ([x]) => x))).toBe(0);
    expect(
      Arr.reduce(normals, 0, (sum, x) => sum + x) / normals.length
    ).toBeGreaterThan(0.6);
  });
});

describe("topMesh", () => {
  it("runs inland from the edge at its height and faces the sky", () => {
    const top = topMesh(CRAG, 10, 20);
    const xs = axis(top.positions, 0);
    const ups = axis(top.normals, 1);

    expect(top.indices).toHaveLength(10 * 20 * 6);
    expect(Math.min(...xs)).toBeLessThan(-CRAG.back + 10);
    expect(Math.min(...ups)).toBeGreaterThan(0.5);
    expect(top.positions[1]).toBe(CRAG.height);
  });
});
