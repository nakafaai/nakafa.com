import type { Outline } from "@repo/design-system/components/three/flora/blade";
import {
  bladeMesh,
  veinAt,
} from "@repo/design-system/components/three/flora/blade";
import { solidOf } from "@repo/design-system/components/three/flora/solid";
import type { BufferGeometry } from "three";
import { Color, Float32BufferAttribute, Matrix4, Vector3 } from "three";

const UP = new Vector3(0, 1, 0);
const EAST = new Vector3(1, 0, 0);

/** Packs a stem or cushion with vertical shading for a merged patch. */
export function colorStem(
  raw: BufferGeometry,
  base: Color,
  tip: Color,
  height: number
) {
  const shape = raw.toNonIndexed();
  raw.dispose();
  shape.deleteAttribute("uv");
  const vertices = shape.getAttribute("position");
  const colors = new Float32Array(vertices.count * 3);
  const shade = new Color();
  for (let vertex = 0; vertex < vertices.count; vertex += 1) {
    const share = Math.min(1, Math.max(0, vertices.getY(vertex) / height));
    shade.lerpColors(base, tip, share).toArray(colors, vertex * 3);
  }
  shape.setAttribute("color", new Float32BufferAttribute(colors, 3));
  return shape;
}

/** Places a veined blade at its petiole, with an optional species-specific mark. */
export function placeBlade({
  base,
  columns,
  droop,
  heading,
  length,
  mark,
  origin,
  outline,
  pitch,
  rows,
  tip,
  width,
}: {
  readonly base: Color;
  readonly columns: number;
  readonly droop: number;
  readonly heading: number;
  readonly length: number;
  readonly mark?: {
    readonly at: (along: number, across: number) => number;
    readonly color: Color;
  };
  readonly origin: Vector3;
  readonly outline: Outline;
  readonly pitch: number;
  readonly rows: number;
  readonly tip: Color;
  readonly width: number;
}) {
  const blade = bladeMesh({
    arch: droop * 0.7,
    columns,
    fold: 0.3,
    length,
    outline,
    relief: 0.02,
    rows,
    teeth: 0,
    veins: 6,
    wave: 0.1,
    width,
  });
  const along = new Vector3(
    Math.cos(pitch) * Math.cos(heading),
    Math.sin(pitch),
    Math.cos(pitch) * Math.sin(heading)
  );
  const side = new Vector3().crossVectors(along, UP);
  if (side.lengthSq() < 1e-4) {
    side.copy(EAST);
  }
  side.normalize();
  const face = new Vector3().crossVectors(side, along).normalize();
  const turn = new Matrix4().makeBasis(along, face, side).setPosition(origin);
  const geometry = solidOf(blade).applyMatrix4(turn);
  geometry.deleteAttribute("uv");
  const colors = new Float32Array((blade.uvs.length / 2) * 3);
  const shade = new Color();
  for (let vertex = 0; vertex < blade.uvs.length / 2; vertex += 1) {
    const across = Number(blade.uvs[vertex * 2]) * 2 - 1;
    const run = Number(blade.uvs[vertex * 2 + 1]);
    const vein = veinAt(run, across, 6);
    shade.lerpColors(base, tip, Math.min(1, run * 0.8 + vein * 0.35));
    if (mark !== undefined) {
      shade.lerp(mark.color, mark.at(run, across));
    }
    shade.multiplyScalar(0.82 + 0.18 * (1 - across * across));
    shade.toArray(colors, vertex * 3);
  }
  geometry.setAttribute("color", new Float32BufferAttribute(colors, 3));
  const result = geometry.toNonIndexed();
  geometry.dispose();
  return result;
}
