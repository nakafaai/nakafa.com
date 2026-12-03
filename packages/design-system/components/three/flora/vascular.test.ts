import { describe, expect, it } from "@effect/vitest";
import {
  buildSievePlate,
  buildVascular,
} from "@repo/design-system/components/three/flora/vascular";
import { DoubleSide, Mesh, MeshBasicMaterial, Raycaster, Vector3 } from "three";

describe("phloem anatomy", () => {
  it("perforates the sieve plate through its central and outer pores", () => {
    const geometry = buildSievePlate();
    const mesh = new Mesh(
      geometry,
      new MeshBasicMaterial({ side: DoubleSide })
    );
    const down = new Vector3(0, -1, 0);
    const ray = new Raycaster(new Vector3(0, 0.1, 0), down);
    expect(ray.intersectObject(mesh)).toHaveLength(0);
    ray.set(new Vector3(0.045, 0.1, 0), down);
    expect(ray.intersectObject(mesh)).toHaveLength(0);
    ray.set(new Vector3(0.024, 0.1, 0), down);
    expect(ray.intersectObject(mesh).length).toBeGreaterThan(0);
  });

  it("separates adjacent sieve-tube elements and sets xylem beside them", () => {
    const { upper, lower, vessel, lowerLinks, upperLinks } = buildVascular();
    upper.computeBoundingBox();
    lower.computeBoundingBox();
    vessel.computeBoundingBox();
    lowerLinks.computeBoundingBox();
    upperLinks.computeBoundingBox();

    expect(lowerLinks.boundingBox?.max.y).toBeLessThan(
      Number(upperLinks.boundingBox?.min.y)
    );
    expect(upper.boundingBox?.min.y).toBeGreaterThan(
      Number(lower.boundingBox?.max.y)
    );
    expect(vessel.boundingBox?.max.x).toBeLessThan(
      Number(upper.boundingBox?.min.x)
    );
    expect(upperLinks.boundingBox?.max.y).toBeGreaterThan(
      Number(upper.boundingBox?.min.y)
    );
    expect(lowerLinks.boundingBox?.min.y).toBeLessThan(
      Number(lower.boundingBox?.max.y)
    );
  });
});
