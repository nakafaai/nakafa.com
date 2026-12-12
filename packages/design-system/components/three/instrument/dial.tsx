import { useGlide } from "@repo/design-system/components/three/instrument/glide";
import { GlassMaterial } from "@repo/design-system/components/three/physical";
import {
  dialAngle,
  dialMarks,
} from "@repo/design-system/components/three/print/dial";
import { PrintDisc } from "@repo/design-system/components/three/print/layer";
import { usePrintNumber } from "@repo/design-system/components/three/print/number";
import { words } from "@repo/design-system/components/three/print/sheet";
import { SurfaceMaterial } from "@repo/design-system/components/three/surface/material";
import { INSTRUMENT_COLORS } from "@repo/design-system/lib/material/instrument";
import { Array as Arr, Schema } from "effect";
import { useMemo, useRef } from "react";
import type { Group } from "three";
import { Vector2 } from "three";

/** Where the needle stands at zero and at full scale, counter-clockwise from the x axis. */
const SWEEP = { from: (Math.PI * 4) / 3, to: -Math.PI / 3 } as const;

/** How quickly the needle settles on a new load, per second. */
const SETTLE = 4;

/** The bezel's profile for a face of radius 1: a turned chrome ring that holds the crystal. */
const BEZEL = [
  [0.985, 0],
  [1.125, 0],
  [1.14, 0.035],
  [1.11, 0.115],
  [1.045, 0.15],
  [0.985, 0.13],
] as const;

/**
 * The scale a dial prints: it runs from 0 to `full`, numbered every
 * `major` and ticked every `minor`, in the unit `unit` printed over the
 * pivot.
 */
export const DialScaleSchema = Schema.Struct({
  full: Schema.Finite,
  major: Schema.Finite,
  minor: Schema.Finite,
  unit: Schema.String,
});
type DialScale = typeof DialScaleSchema.Type;

/**
 * The dial of a spring balance or a gauge, facing +z in millimetres: a
 * chrome bezel round a printed face, a red needle on a polished hub, and a
 * crystal over them. The face is printed with `scale`, and the needle turns
 * to `load` on it, settling as a sprung needle does. The needle follows
 * the share of full scale the load stands at, so a face printed again in
 * other units of one full load leaves it where it is.
 *
 * @param radius - The radius of the face, in millimetres
 * @param scale - The printed scale and its unit
 * @param load - The reading the needle shows, in the scale's unit
 */
export function Dial({
  load,
  radius,
  scale,
}: {
  readonly load: number;
  readonly radius: number;
  readonly scale: DialScale;
}) {
  const needle = useRef<Group>(null);
  const format = usePrintNumber();
  const bezel = useMemo(
    () =>
      Arr.map(
        BEZEL,
        ([across, up]) => new Vector2(across * radius, up * radius)
      ),
    [radius]
  );
  const dial = useMemo(
    () => ({
      centre: [0, 0] as const,
      radius: radius - 5,
      scale: {
        from: 0,
        major: scale.major,
        minor: scale.minor,
        to: scale.full,
      },
      sweep: SWEEP,
    }),
    [radius, scale.full, scale.major, scale.minor]
  );
  const sheet = useMemo(
    () => ({
      ground: INSTRUMENT_COLORS.dialFace,
      height: radius * 2,
      marks: [
        ...dialMarks(dial, format, {
          ink: INSTRUMENT_COLORS.scaleInk,
          numbered: true,
        }),
        words({
          at: [0, radius * 0.24],
          ink: INSTRUMENT_COLORS.scaleInk,
          size: radius * 0.2,
          text: scale.unit,
        }),
      ],
      width: radius * 2,
    }),
    [dial, format, radius, scale.unit]
  );

  useGlide(load / scale.full, SETTLE, (share) => {
    needle.current?.rotation.set(0, 0, dialAngle(dial, share * scale.full));
  });

  return (
    <group>
      <mesh castShadow rotation={[Math.PI / 2, 0, 0]}>
        <latheGeometry args={[bezel, 96]} />
        <SurfaceMaterial
          color={INSTRUMENT_COLORS.satinChrome}
          metalness={1}
          repeat={[8, 1]}
          roughness={0.22}
          surface="brushed"
        />
      </mesh>
      <group position={[0, 0, 0.6]}>
        <PrintDisc sheet={sheet} stock="ink" />
      </group>
      <group position={[0, 0, radius * 0.055]} ref={needle}>
        <mesh position={[radius * 0.32, 0, 0]}>
          <boxGeometry args={[radius * 1.08, radius * 0.0225, radius * 0.01]} />
          <meshStandardMaterial
            color={INSTRUMENT_COLORS.dialNeedle}
            roughness={0.4}
          />
        </mesh>
      </group>
      <mesh position={[0, 0, radius * 0.06]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry
          args={[radius * 0.065, radius * 0.075, radius * 0.035, 32]}
        />
        <SurfaceMaterial
          color={INSTRUMENT_COLORS.satinChrome}
          metalness={1}
          repeat={[6, 2]}
          roughness={0.42}
          surface="brushed"
        />
      </mesh>
      <mesh position={[0, 0, radius * 0.115]}>
        <circleGeometry args={[radius + 1.6, 96]} />
        <GlassMaterial color={INSTRUMENT_COLORS.crystal} opacity={0.1} />
      </mesh>
    </group>
  );
}
