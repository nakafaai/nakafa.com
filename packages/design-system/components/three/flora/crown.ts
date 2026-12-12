import { fractalAt } from "@repo/design-system/components/three/field/noise";
import { FLORA_COLORS } from "@repo/design-system/lib/material/flora";
import { Array as Arr } from "effect";
import { Color, Float32BufferAttribute, IcosahedronGeometry } from "three";
import { mergeVertices } from "three/examples/jsm/utils/BufferGeometryUtils.js";

/**
 * The crown of a broadleaf tree as it looks from the air: one rounded mass
 * of foliage a metre in radius, lumpy where its boughs bunch their leaves,
 * flatter underneath where the shade thins it, darker in its hollows and on
 * its shaded side and lighter where the top catches the sky. A whole park of
 * trees is drawn from a few of these, each scaled and turned, because a
 * camera a hundred metres up sees the masses of leaves and never one leaf.
 */

/** How many times each face of the icosahedron the crown starts from is split. */
const DETAIL = 4;

/** How far the lumps push the foliage in and out, as shares of the radius. */
const LEAST = 0.74;
const LUMP = 0.5;

/** How much flatter the crown is than round, over and under its middle. */
const TOP = 0.86;
const UNDER = 0.55;

/** The tone of the foliage in deep shade and in full light. */
const SHADE = new Color(FLORA_COLORS.leafDeep);
const LIGHT = new Color(FLORA_COLORS.leafSun);

/**
 * The radius of the crown at one direction from its middle, as a share of a
 * metre: how far its foliage reaches there.
 *
 * @param x - The direction's east part, on the unit sphere
 * @param y - The direction's up part, on the unit sphere
 * @param z - The direction's south part, on the unit sphere
 * @param seed - Which crown
 */
export function crownReach(x: number, y: number, z: number, seed: number) {
  const round = Math.atan2(z, x) / (2 * Math.PI) + 0.5;
  const height = y * 0.5 + 0.5;
  return LEAST + LUMP * fractalAt(round, height, 7, 4, seed);
}

/**
 * The mesh of one crown, its middle at the origin and its colours in its
 * vertices, smooth between its lumps.
 *
 * @param seed - Which crown: another seed gives another, unrelated one
 */
export function crownGeometry(seed: number) {
  const sphere = new IcosahedronGeometry(1, DETAIL);
  sphere.deleteAttribute("normal");
  sphere.deleteAttribute("uv");
  const geometry = mergeVertices(sphere);
  sphere.dispose();
  const position = geometry.getAttribute("position");
  const tones = Arr.flatMap(Arr.range(0, position.count - 1), (index) => {
    const x = position.getX(index);
    const y = position.getY(index);
    const z = position.getZ(index);
    const reach = crownReach(x, y, z, seed);
    position.setXYZ(
      index,
      x * reach,
      y * reach * (y < 0 ? UNDER : TOP),
      z * reach
    );
    const lit = Math.min(
      Math.max(0.15 + 0.55 * (y * 0.5 + 0.5) + 1.1 * (reach - 0.98), 0),
      1
    );
    const tone = SHADE.clone().lerp(LIGHT, lit);
    return [tone.r, tone.g, tone.b];
  });
  geometry.setAttribute("color", new Float32BufferAttribute(tones, 3));
  geometry.computeVertexNormals();
  return geometry;
}
