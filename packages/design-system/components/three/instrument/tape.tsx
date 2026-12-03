import { RoundedBox } from "@react-three/drei";
import {
  TAPE,
  tapeMarks,
  tapeNumerals,
  tapeSpan,
} from "@repo/design-system/components/three/instrument/blade";
import {
  Marks,
  Numeral,
} from "@repo/design-system/components/three/instrument/ink";
import { MILLIMETRE } from "@repo/design-system/components/three/instrument/scale";
import { SurfaceMaterial } from "@repo/design-system/components/three/surface/material";
import { INSTRUMENT_COLORS } from "@repo/design-system/lib/material/instrument";
import { Array as Arr } from "effect";
import { useMemo } from "react";

/** Rivet offsets on the zero-end steel tang, in millimetres. */
const RIVETS = [
  [5, -7],
  [5, -18],
] as const;

/**
 * A yellow enamelled steel measuring tape lying face up on the bench from 0
 * to `length` centimetres: a riveted steel zero-end hook, bold whole-centimetre
 * graduations along its far edge, numerals at every centimetre, and a compact
 * rubber-armoured reel housing at its far end.
 *
 * Drawn in scene units with its zero face at x = 0, its scale along +x, and
 * its graduated edge at z = 0 facing -z (matching `Rule`).
 *
 * @param length - How far the graduated stretch runs, in centimetres
 */
export function Tape({ length }: { readonly length: number }) {
  const marks = useMemo(() => tapeMarks(length), [length]);
  const numerals = useMemo(() => tapeNumerals(length), [length]);
  const span = useMemo(() => tapeSpan(length), [length]);

  return (
    <group rotation={[-Math.PI / 2, 0, 0]} scale={MILLIMETRE}>
      <RoundedBox
        args={[span.bladeLength, TAPE.tall, TAPE.thick]}
        castShadow
        position={[span.bladeCenter, -TAPE.tall / 2, TAPE.thick / 2]}
        radius={0.18}
        receiveShadow
        smoothness={2}
      >
        <SurfaceMaterial
          bump={0.18}
          coat={0.45}
          color={INSTRUMENT_COLORS.tapeYellow}
          metalness={0.22}
          repeat={[length / 4, 1]}
          roughness={0.42}
          surface="paint"
        />
      </RoundedBox>
      <mesh
        castShadow
        position={[-TAPE.hookThick / 2, -TAPE.tall / 2, TAPE.hookDrop / 2]}
        receiveShadow
      >
        <boxGeometry args={[TAPE.hookThick, TAPE.tall, TAPE.hookDrop]} />
        <SurfaceMaterial
          bump={0.3}
          color={INSTRUMENT_COLORS.toolSteel}
          metalness={1}
          roughness={0.34}
          surface="brushed"
        />
      </mesh>
      <mesh
        castShadow
        position={[TAPE.tang / 2, -TAPE.tall / 2, TAPE.thick + 0.16]}
        receiveShadow
      >
        <boxGeometry args={[TAPE.tang, TAPE.tall - 2, 0.32]} />
        <SurfaceMaterial
          bump={0.3}
          color={INSTRUMENT_COLORS.toolSteel}
          metalness={1}
          roughness={0.34}
          surface="brushed"
        />
      </mesh>
      {Arr.map(RIVETS, ([rx, ry]) => (
        <mesh
          key={`${rx}-${ry}`}
          position={[rx, ry, TAPE.thick + 0.42]}
          rotation={[Math.PI / 2, 0, 0]}
        >
          <cylinderGeometry args={[1.3, 1.3, 0.45, 16]} />
          <SurfaceMaterial
            color={INSTRUMENT_COLORS.satinChrome}
            metalness={1}
            roughness={0.28}
            surface="polished"
          />
        </mesh>
      ))}
      <Marks placements={marks} />
      {Arr.map(numerals, (numeral) => (
        <Numeral
          at={numeral.at}
          height={numeral.major ? 4.4 : 3.4}
          key={numeral.text}
          text={numeral.text}
        />
      ))}
      <Numeral at={[22, -20.6, TAPE.thick + 0.02]} height={3} text="cm" />
      <RoundedBox
        args={[TAPE.caseWidth, TAPE.caseDepth, TAPE.caseHeight]}
        castShadow
        position={[span.caseCenter, -TAPE.tall / 2, TAPE.caseHeight / 2]}
        radius={4.5}
        receiveShadow
        smoothness={4}
      >
        <SurfaceMaterial
          bump={0.25}
          color={INSTRUMENT_COLORS.caseShell}
          roughness={0.72}
          surface="rubber"
        />
      </RoundedBox>
      <RoundedBox
        args={[TAPE.caseWidth - 8, TAPE.caseDepth - 7, TAPE.caseHeight + 0.8]}
        castShadow
        position={[span.caseCenter, -TAPE.tall / 2, TAPE.caseHeight / 2]}
        radius={3.5}
        receiveShadow
        smoothness={3}
      >
        <SurfaceMaterial
          bump={0.15}
          coat={0.35}
          color={INSTRUMENT_COLORS.tapeYellow}
          roughness={0.44}
          surface="plastic"
        />
      </RoundedBox>
    </group>
  );
}
