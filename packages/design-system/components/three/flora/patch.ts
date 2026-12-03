import {
  chanceAt,
  fractalAt,
} from "@repo/design-system/components/three/field/noise";
import {
  colorStem,
  placeBlade,
} from "@repo/design-system/components/three/flora/placement";
import { BIOME_COLORS } from "@repo/design-system/lib/material/biome";
import { Array as Arr } from "effect";
import {
  CatmullRomCurve3,
  Color,
  ConeGeometry,
  CylinderGeometry,
  SphereGeometry,
  TubeGeometry,
  Vector3,
} from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";

/** Feathered fronds on a fern, grown from a shared crown at the soil surface. */
export function growFern(seed: number) {
  const stem = new Color(BIOME_COLORS.canopyDeep);
  const base = new Color(BIOME_COLORS.fernTeal);
  const tip = new Color(BIOME_COLORS.canopySun);
  const parts = Arr.flatMap(Arr.range(0, 7), (frond) => {
    const yaw = (frond * Math.PI) / 4 + chanceAt(frond, 2, seed) * 0.35;
    const length = 0.32 + chanceAt(frond, 5, seed) * 0.09;
    const rise = 0.22 + chanceAt(frond, 7, seed) * 0.09;
    const x = Math.cos(yaw) * length;
    const z = Math.sin(yaw) * length;
    const path = new CatmullRomCurve3([
      new Vector3(0, 0, 0),
      new Vector3(x * 0.42, rise * 0.85, z * 0.42),
      new Vector3(x * 0.78, rise * 0.96, z * 0.78),
      new Vector3(x, rise * 0.42, z),
    ]);
    const pinnae = Arr.flatMap(Arr.range(1, 7), (index) => {
      const along = index / 8;
      return Arr.map([-1, 1], (side) =>
        placeBlade({
          base,
          columns: 2,
          droop: 0.24,
          heading: yaw + side * 0.95,
          length: 0.09 * Math.sin(along * Math.PI) + 0.016,
          origin: path.getPoint(along),
          outline: "lanceolate",
          pitch: 0.09,
          rows: 5,
          tip,
          width: 0.022,
        })
      );
    });
    return [
      colorStem(new TubeGeometry(path, 12, 0.004, 5, false), stem, tip, rise),
      ...pinnae,
    ];
  });
  const patch = mergeGeometries(parts);
  for (const part of parts) {
    part.dispose();
  }
  return patch;
}

/** A low, irregular bryophyte mat with upright reddish-brown spore capsules. */
export function growMoss(seed: number) {
  const deep = new Color(BIOME_COLORS.canopyDeep);
  const velvet = new Color(BIOME_COLORS.mossOlive);
  const bright = new Color(BIOME_COLORS.lichenLime);
  const spore = new Color(BIOME_COLORS.barkWarm);
  const mounds = Arr.flatMap(Arr.range(0, 13), (index) => {
    const turn = index * 2.399_963;
    const radius = 0.066 + chanceAt(index, 5, seed) * 0.058;
    const reach = 0.16 * Math.sqrt(index / 13);
    const centreX = Math.cos(turn) * reach;
    const centreZ = Math.sin(turn) * reach;
    const shade = index % 2 === 0 ? velvet : bright;
    const mound = new SphereGeometry(
      radius,
      12,
      8,
      0,
      Math.PI * 2,
      0,
      Math.PI / 2
    );
    const grainAt = (x: number, z: number) =>
      0.86 + 0.28 * fractalAt(x * 13, z * 13, 6, 6, seed + index);
    const vertices = mound.getAttribute("position");
    for (let vertex = 0; vertex < vertices.count; vertex += 1) {
      const x = vertices.getX(vertex);
      const y = vertices.getY(vertex);
      const z = vertices.getZ(vertex);
      const grain = grainAt(x, z);
      vertices.setXYZ(vertex, x * grain, y * 0.35 * grain, z * grain);
    }
    mound.translate(centreX, 0, centreZ);
    mound.computeVertexNormals();

    const shoots = Arr.makeBy(48, (shoot) => {
      const around = shoot * 2.399_963;
      const far = radius * 0.97 * Math.sqrt((shoot + 0.5) / 48);
      const x = Math.cos(around) * far;
      const z = Math.sin(around) * far;
      const grain = grainAt(x, z);
      const surface = Math.sqrt(radius * radius - far * far) * 0.35 * grain;
      const height = 0.005 + 0.013 * chanceAt(shoot, index, seed);
      const leaf = new ConeGeometry(height * 0.23, height, 3);
      leaf.rotateZ(Math.cos(around) * 0.45);
      leaf.translate(
        centreX + x * grain,
        surface + height * 0.27,
        centreZ + z * grain
      );
      return colorStem(leaf, velvet, shade, surface + height);
    });
    return [colorStem(mound, deep, velvet, 0.05), ...shoots];
  });
  const capsules = Arr.flatMap(Arr.range(0, 10), (index) => {
    const turn = index * 2.399_963;
    const reach = 0.04 + chanceAt(index, 9, seed) * 0.11;
    const height = 0.09 + chanceAt(index, 11, seed) * 0.037;
    const x = Math.cos(turn) * reach;
    const z = Math.sin(turn) * reach;
    const seta = new CylinderGeometry(0.0016, 0.002, height, 5);
    seta.translate(x, height / 2, z);
    const cap = new SphereGeometry(0.007, 8, 6);
    cap.scale(0.8, 1.65, 0.8);
    cap.rotateZ(0.34);
    cap.translate(x, height, z);
    return [
      colorStem(seta, velvet, spore, height),
      colorStem(cap, spore, spore, height),
    ];
  });
  const parts = [...mounds, ...capsules];
  const patch = mergeGeometries(parts);
  for (const part of parts) {
    part.dispose();
  }
  return patch;
}
