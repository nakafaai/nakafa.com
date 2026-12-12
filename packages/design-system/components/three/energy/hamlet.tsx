import type { Placement } from "@repo/design-system/components/three/repeat";
import { Repeat } from "@repo/design-system/components/three/repeat";
import { SurfaceMaterial } from "@repo/design-system/components/three/surface/material";
import { getColor } from "@repo/design-system/lib/color";
import { ENERGY_COLORS } from "@repo/design-system/lib/material/energy";
import { TOWN_COLORS } from "@repo/design-system/lib/material/town";
import { Array as Arr, Schema } from "effect";
import { useEffect, useMemo } from "react";
import { ExtrudeGeometry, Shape } from "three";

/** One cottage of the hamlet: how wide, deep and high its walls are, and how high its roof rises over them, in metres. */
const COTTAGE = { deep: 4.2, high: 2.5, rise: 1.4, wide: 5.6 } as const;

/** How far the roof overhangs the walls all round. */
const EAVES = 0.35;

/** A window: how wide and tall, and how high its middle stands. */
const PANE = { high: 0.9, middle: 1.45, wide: 0.8 } as const;

/** A cottage's place in the hamlet: where it stands and how it is turned about the vertical. */
const SpotSchema = Schema.Struct({
  at: Schema.Tuple([Schema.Finite, Schema.Finite, Schema.Finite]),
  turn: Schema.Finite,
});
type Spot = typeof SpotSchema.Type;

/** Where the two windows stand across a cottage's front. */
const WINDOWS = [-1.3, 1.3] as const;

/** Places one part of every cottage, given where the part stands in a cottage facing +z. */
function placeAll(
  cottages: readonly Spot[],
  part: readonly [number, number, number]
): readonly Placement[] {
  return Arr.map(cottages, (cottage) => {
    const cos = Math.cos(cottage.turn);
    const sin = Math.sin(cottage.turn);
    return {
      position: [
        cottage.at[0] + part[0] * cos + part[2] * sin,
        cottage.at[1] + part[1],
        cottage.at[2] - part[0] * sin + part[2] * cos,
      ],
      rotation: [0, cottage.turn, 0],
    };
  });
}

/** The roof of a cottage, a ridged prism of tiles over its walls, shared by every cottage and freed with the hamlet. */
function useRoof() {
  const geometry = useMemo(() => {
    const outline = new Shape();
    const half = COTTAGE.deep / 2 + EAVES;
    outline.moveTo(-half, 0);
    outline.lineTo(half, 0);
    outline.lineTo(0, COTTAGE.rise + EAVES * 0.6);
    outline.closePath();
    const built = new ExtrudeGeometry(outline, {
      bevelEnabled: false,
      depth: COTTAGE.wide + 2 * EAVES,
    });
    built.translate(0, 0, -(COTTAGE.wide / 2 + EAVES));
    built.rotateY(Math.PI / 2);
    return built;
  }, []);
  useEffect(() => () => geometry.dispose(), [geometry]);
  return geometry;
}

/**
 * A hamlet of small rendered cottages under terracotta roofs, each with a
 * window on its front: the first `lit` of them shine from inside, the rest
 * stay dark. Every cottage stands on the ground at its spot, its front
 * turned toward +z by its own turn, and all of them are drawn together in
 * a few draw calls, so a hamlet of many homes costs no more than one.
 *
 * @param cottages - Where each cottage stands, and its turn about the vertical in radians
 * @param lit - How many of them, from the first, have their lights on
 */
export function Hamlet({
  cottages,
  lit,
}: {
  readonly cottages: readonly Spot[];
  readonly lit: number;
}) {
  const roof = useRoof();
  const walls = useMemo(
    () => placeAll(cottages, [0, COTTAGE.high / 2 - 0.15, 0]),
    [cottages]
  );
  const roofs = useMemo(
    () => placeAll(cottages, [0, COTTAGE.high - 0.15, 0]),
    [cottages]
  );
  const shown = Math.min(Math.max(lit, 0), cottages.length);
  const bright = useMemo(
    () =>
      Arr.flatMap(WINDOWS, (x) =>
        placeAll(Arr.take(cottages, shown), [
          x,
          PANE.middle,
          COTTAGE.deep / 2 + 0.02,
        ])
      ),
    [cottages, shown]
  );
  const dark = useMemo(
    () =>
      Arr.flatMap(WINDOWS, (x) =>
        placeAll(Arr.drop(cottages, shown), [
          x,
          PANE.middle,
          COTTAGE.deep / 2 + 0.02,
        ])
      ),
    [cottages, shown]
  );

  return (
    <group>
      <Repeat placements={walls}>
        <boxGeometry args={[COTTAGE.wide, COTTAGE.high + 0.3, COTTAGE.deep]} />
        <SurfaceMaterial
          color={ENERGY_COLORS.wallPlaster}
          repeat={[3, 2]}
          surface="concrete"
        />
      </Repeat>
      <Repeat placements={roofs}>
        <primitive attach="geometry" object={roof} />
        <SurfaceMaterial
          color={TOWN_COLORS.roofTerracotta}
          repeat={[0.6, 0.6]}
          roughness={0.85}
          surface="ceramic"
        />
      </Repeat>
      {bright.length > 0 ? (
        <Repeat placements={bright} shadows={false}>
          <boxGeometry args={[PANE.wide, PANE.high, 0.04]} />
          <meshStandardMaterial
            color={ENERGY_COLORS.windowGlow}
            emissive={ENERGY_COLORS.windowGlow}
            emissiveIntensity={2.6}
            toneMapped={false}
          />
        </Repeat>
      ) : null}
      {dark.length > 0 ? (
        <Repeat placements={dark} shadows={false}>
          <boxGeometry args={[PANE.wide, PANE.high, 0.04]} />
          <meshStandardMaterial
            color={getColor("SLATE", 800)}
            metalness={0.2}
            roughness={0.1}
          />
        </Repeat>
      ) : null}
    </group>
  );
}
