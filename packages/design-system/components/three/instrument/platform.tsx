import { RoundedBox } from "@react-three/drei";
import type { DialScaleSchema } from "@repo/design-system/components/three/instrument/dial";
import { Dial } from "@repo/design-system/components/three/instrument/dial";
import { MILLIMETRE } from "@repo/design-system/components/three/instrument/scale";
import { SurfaceMaterial } from "@repo/design-system/components/three/surface/material";
import { INSTRUMENT_COLORS } from "@repo/design-system/lib/material/instrument";
import { Array as Arr } from "effect";
import type { ReactNode } from "react";

/** The housing: how wide, tall and deep the enamelled body is, in millimetres. */
const BODY = { deep: 270, tall: 150, wide: 300 } as const;

/** The dial: the radius of its face, and how high its middle stands on the front. */
const DIAL = { middle: 82, radius: 62 } as const;

/** The platform: its steel plate and the ribbed rubber mat on it, in millimetres. */
const PLATE = { deep: 262, gap: 5, thick: 6, wide: 292 } as const;
const MAT = { deep: 236, thick: 2.5, wide: 266 } as const;

/** How tall the rubber feet are, in millimetres. */
const FOOT = 5;

/** How high the top of the rubber mat stands over the bench: where a load rests, in scene units. */
export const PLATFORM_TOP =
  (FOOT + BODY.tall + PLATE.gap + PLATE.thick + MAT.thick) * MILLIMETRE;

/** Where the four rubber feet stand under the body, as signs across and along it. */
const FEET = [
  [-1, -1],
  [1, -1],
  [-1, 1],
  [1, 1],
] as const;

/**
 * A spring platform scale on the bench, of the kind a parcel or a bowling
 * ball is weighed on: an enamelled cast housing on rubber feet, a stainless
 * platform with a ribbed rubber mat, and on its front a large dial printed
 * with `scale`, whose needle shows `load`. Two scales of one full load put
 * the needle at one angle for one load, so only the printed numbers change
 * between units.
 *
 * It is drawn in scene units with the dial toward +z. Its children are what
 * it weighs, placed in scene units from the middle of the mat's top.
 *
 * @param load - The load on the platform, in the scale's unit
 * @param scale - The scale printed on the dial and its unit
 */
export function PlatformScale({
  children,
  load,
  scale,
}: {
  readonly children?: ReactNode;
  readonly load: number;
  readonly scale: typeof DialScaleSchema.Type;
}) {
  return (
    <group>
      <group scale={MILLIMETRE}>
        {Arr.map(FEET, ([across, along]) => (
          <mesh
            castShadow
            key={`${across} ${along}`}
            position={[
              across * (BODY.wide / 2 - 24),
              FOOT / 2,
              along * (BODY.deep / 2 - 24),
            ]}
          >
            <cylinderGeometry args={[11, 12, FOOT, 24]} />
            <SurfaceMaterial
              color={INSTRUMENT_COLORS.gripPad}
              roughness={0.85}
              surface="rubber"
            />
          </mesh>
        ))}
        <RoundedBox
          args={[BODY.wide, BODY.tall, BODY.deep]}
          castShadow
          position={[0, FOOT + BODY.tall / 2, 0]}
          radius={14}
          receiveShadow
          smoothness={6}
        >
          <SurfaceMaterial
            coat={0.5}
            color={INSTRUMENT_COLORS.hammertone}
            repeat={[6, 3]}
            roughness={0.5}
            surface="cast"
          />
        </RoundedBox>
        <group position={[0, FOOT + DIAL.middle, BODY.deep / 2]}>
          <Dial load={load} radius={DIAL.radius} scale={scale} />
        </group>
        <mesh castShadow position={[0, FOOT + BODY.tall + PLATE.gap / 2, 0]}>
          <cylinderGeometry args={[22, 26, PLATE.gap, 32]} />
          <SurfaceMaterial
            color={INSTRUMENT_COLORS.satinChrome}
            metalness={1}
            repeat={[4, 1]}
            roughness={0.4}
            surface="brushed"
          />
        </mesh>
        <RoundedBox
          args={[PLATE.wide, PLATE.thick, PLATE.deep]}
          castShadow
          position={[0, FOOT + BODY.tall + PLATE.gap + PLATE.thick / 2, 0]}
          radius={2}
          receiveShadow
          smoothness={3}
        >
          <SurfaceMaterial
            color={INSTRUMENT_COLORS.satinChrome}
            metalness={1}
            repeat={[6, 5]}
            roughness={0.34}
            surface="brushed"
          />
        </RoundedBox>
        <RoundedBox
          args={[MAT.wide, MAT.thick, MAT.deep]}
          position={[
            0,
            FOOT + BODY.tall + PLATE.gap + PLATE.thick + MAT.thick / 2,
            0,
          ]}
          radius={1}
          receiveShadow
          smoothness={2}
        >
          <SurfaceMaterial
            color={INSTRUMENT_COLORS.gripPad}
            repeat={[8, 7]}
            roughness={0.8}
            surface="rubber"
          />
        </RoundedBox>
      </group>
      <group position={[0, PLATFORM_TOP, 0]}>{children}</group>
    </group>
  );
}
