import { RoundedBox } from "@react-three/drei";
import {
  Marks,
  Numeral,
} from "@repo/design-system/components/three/instrument/ink";
import { MILLIMETRE } from "@repo/design-system/components/three/instrument/scale";
import {
  SQUARE,
  squareInchMarks,
  squareInchNumerals,
  squareNumerals,
  squareScaleMarks,
} from "@repo/design-system/components/three/instrument/upright";
import { SurfaceMaterial } from "@repo/design-system/components/three/surface/material";
import { INSTRUMENT_COLORS } from "@repo/design-system/lib/material/instrument";
import { LABWARE_COLORS } from "@repo/design-system/lib/material/labware";
import { Array as Arr } from "effect";
import { useMemo } from "react";

/** Fastener heights on the rear of the machined base shoe, in millimetres. */
const FASTENERS = [4.5, 9.8] as const;

/**
 * A machinist's vertical stainless-steel height rule (try-square) standing
 * flush on the bench at y = 0 in scene units (`MILLIMETRE` scale). The zero
 * mark sits directly on the bench datum, the graduated left edge stands at
 * x = 0, and the heavy blued cast-iron base shoe sits cleanly behind the blade
 * so nothing obstructs the front scale face or an adjacent specimen on x < 0.
 * A rule with `inches` carries an inch scale too, in sixteenths up its right
 * edge, and each edge names its unit at the top.
 *
 * @param length - Highest millimetre graduation on the blade, in millimetres
 * @param inches - Whether the right edge is graduated in inches
 */
export function HeightSquare({
  inches = false,
  length,
}: {
  readonly inches?: boolean;
  readonly length: number;
}) {
  const bladeHeight = length + SQUARE.topMargin;
  const marks = useMemo(() => squareScaleMarks(length), [length]);
  const numerals = useMemo(() => squareNumerals(length), [length]);
  const inchMarks = useMemo(
    () => (inches ? squareInchMarks(length) : []),
    [inches, length]
  );
  const inchNumerals = useMemo(
    () => (inches ? squareInchNumerals(length) : []),
    [inches, length]
  );

  return (
    <group scale={MILLIMETRE}>
      <mesh
        castShadow
        position={[
          SQUARE.bladeWidth / 2,
          bladeHeight / 2,
          -SQUARE.bladeThick / 2,
        ]}
        receiveShadow
      >
        <boxGeometry
          args={[SQUARE.bladeWidth, bladeHeight, SQUARE.bladeThick]}
        />
        <SurfaceMaterial
          bump={0.22}
          color={INSTRUMENT_COLORS.satinChrome}
          metalness={0.38}
          repeat={[1.5, bladeHeight / 28]}
          roughness={0.42}
          surface="brushed"
        />
      </mesh>
      <Marks placements={marks} />
      {Arr.map(numerals, (item) => (
        <Numeral at={item.at} height={2.5} key={item.value} text={item.text} />
      ))}
      <Marks placements={inchMarks} />
      {Arr.map(inchNumerals, (item) => (
        <Numeral at={item.at} height={2.5} key={item.text} text={item.text} />
      ))}
      {inches ? (
        <>
          <Numeral at={[7.6, length + 3.4, 0.05]} height={2.4} text="mm" />
          <Numeral at={[16.4, length + 3.4, 0.05]} height={2.4} text="in" />
        </>
      ) : (
        <Numeral at={[16.8, length - 4, 0.05]} height={2.6} text="mm" />
      )}
      <RoundedBox
        args={[SQUARE.footWide, SQUARE.footTall, SQUARE.footDeep]}
        castShadow
        position={[
          SQUARE.footWide / 2 + 1.2,
          SQUARE.footTall / 2,
          -SQUARE.bladeThick - SQUARE.footDeep / 2,
        ]}
        radius={1.2}
        receiveShadow
        smoothness={3}
      >
        <SurfaceMaterial
          bump={0.45}
          color={LABWARE_COLORS.castIron}
          metalness={0.75}
          repeat={[2, 2]}
          roughness={0.48}
          surface="cast"
        />
      </RoundedBox>
      {Arr.map(FASTENERS, (height) => (
        <mesh
          castShadow
          key={height}
          position={[
            SQUARE.footWide + 1.6,
            height,
            -SQUARE.bladeThick - SQUARE.footDeep * 0.45,
          ]}
          rotation={[0, 0, Math.PI / 2]}
        >
          <cylinderGeometry args={[1.6, 1.6, 1.2, 20]} />
          <SurfaceMaterial
            color={INSTRUMENT_COLORS.brass}
            metalness={1}
            roughness={0.28}
            surface="brushed"
          />
        </mesh>
      ))}
    </group>
  );
}

/**
 * A thin dark epoxy benchtop datum slab sitting directly below y = 0, used
 * inside a close-up `<Inset>` so the 0 mm bench surface stays visible under
 * thin specimens.
 */
export function BenchDatum() {
  return (
    <group scale={MILLIMETRE}>
      <mesh position={[-30, -2.5, 0]} receiveShadow>
        <boxGeometry args={[180, 5, 90]} />
        <SurfaceMaterial
          bump={0.18}
          color={LABWARE_COLORS.bezel}
          repeat={[6, 4]}
          roughness={0.72}
          surface="resin"
        />
      </mesh>
    </group>
  );
}
