import { RoundedBox } from "@react-three/drei";
import type { Spot } from "@repo/design-system/components/three/energy/sankey";
import { bandOutline } from "@repo/design-system/components/three/energy/sankey";
import { Matter } from "@repo/design-system/components/three/matter/material";
import { Array as Arr } from "effect";
import { useEffect, useMemo } from "react";
import { ExtrudeGeometry, Shape } from "three";

/** How far the band's edges are rounded off. */
const BEVEL = 0.003;

/** How thick the glowing floor under a chart is. */
export const POOL_THICK = 0.008;

/**
 * A band of glowing acrylic in a Sankey chart of energy, standing in the
 * plane z = 0: its top edge runs from `from` to `to`, bending along an S
 * between different heights, and it is `thick` deep below that edge, as
 * thick as the energy it carries. A band too thin to see draws nothing.
 *
 * @example
 * <Ribbon color={amber} depth={0.06} from={[0, 0.6]} thick={0.3} to={[0.4, 0.6]} />
 *
 * @param color - The colour of the energy it carries
 * @param depth - How far it reaches toward the reader and away, in scene units
 * @param from - Where its top edge starts
 * @param thick - How deep it is under its top edge
 * @param to - Where its top edge ends
 */
export function Ribbon({
  color,
  depth,
  from,
  thick,
  to,
}: {
  readonly color: string;
  readonly depth: number;
  readonly from: Spot;
  readonly thick: number;
  readonly to: Spot;
}) {
  const [x0, y0] = from;
  const [x1, y1] = to;
  const geometry = useMemo(() => {
    const outline = bandOutline([x0, y0], [x1, y1], thick);
    const shape = new Shape();
    shape.moveTo(outline[0][0], outline[0][1]);
    for (const [x, y] of Arr.drop(outline, 1)) {
      shape.lineTo(x, y);
    }
    shape.closePath();
    const band = new ExtrudeGeometry(shape, {
      bevelEnabled: true,
      bevelSegments: 2,
      bevelSize: Math.min(BEVEL, thick / 4),
      bevelThickness: BEVEL,
      curveSegments: 4,
      depth: Math.max(depth - BEVEL * 2, 0.001),
    });
    band.translate(0, 0, -depth / 2 + BEVEL);
    return band;
  }, [depth, thick, x0, x1, y0, y1]);
  useEffect(() => () => geometry.dispose(), [geometry]);

  if (thick < 0.001) {
    return null;
  }

  return (
    <mesh castShadow geometry={geometry} receiveShadow>
      <Matter color={color} glow={0.45} of="plastic" opacity={0.9} />
    </mesh>
  );
}

/**
 * The glowing source a Sankey chart of energy flows out of: a ball of light
 * in the colour of the energy it gives, on the origin.
 *
 * @example
 * <Source color={amber} radius={0.05} />
 *
 * @param color - The colour of the energy it gives
 * @param radius - The ball's radius, in scene units
 */
export function Source({
  color,
  radius,
}: {
  readonly color: string;
  readonly radius: number;
}) {
  return (
    <mesh>
      <sphereGeometry args={[radius, 32, 24]} />
      <Matter color={color} glow={1.2} of="light" />
    </mesh>
  );
}

/**
 * A machine in a Sankey chart of energy: a slab of brushed steel `tall`
 * high and `depth` deep, standing across the bands on the origin, where the
 * energy it is handed splits into what it passes on and what it loses.
 *
 * @example
 * <Machine depth={0.12} tall={0.45} />
 *
 * @param depth - How far it reaches toward the reader and away
 * @param tall - How tall it stands, centred on the origin
 */
export function Machine({
  depth,
  tall,
}: {
  readonly depth: number;
  readonly tall: number;
}) {
  return (
    <RoundedBox
      args={[0.03, tall, depth]}
      castShadow
      radius={0.006}
      receiveShadow
      smoothness={3}
    >
      <Matter finish="brushed" of="steel" />
    </RoundedBox>
  );
}

/**
 * The glowing floor a Sankey chart's losses pour into, `long` along x and
 * `deep` along z, lying on y = 0 with its middle on the origin, lit in the
 * colour of the energy handed to the surroundings.
 *
 * @example
 * <Pool color={pink} deep={0.24} long={0.9} />
 *
 * @param color - The colour of the energy it gathers
 * @param deep - How far it reaches toward the reader and away
 * @param long - How far it runs along x
 */
export function Pool({
  color,
  deep,
  long,
}: {
  readonly color: string;
  readonly deep: number;
  readonly long: number;
}) {
  return (
    <RoundedBox
      args={[long, POOL_THICK, deep]}
      position={[0, POOL_THICK / 2, 0]}
      radius={POOL_THICK / 2}
      receiveShadow
      smoothness={2}
    >
      <Matter color={color} glow={0.25} of="plastic" />
    </RoundedBox>
  );
}
