import { RoundedBox } from "@react-three/drei";
import {
  STICK,
  stickSheet,
} from "@repo/design-system/components/three/instrument/metre";
import { Matter } from "@repo/design-system/components/three/matter/material";
import { PrintFace } from "@repo/design-system/components/three/print/layer";
import { usePrintNumber } from "@repo/design-system/components/three/print/number";
import { SurfaceMaterial } from "@repo/design-system/components/three/surface/material";
import { INSTRUMENT_COLORS } from "@repo/design-system/lib/material/instrument";
import { useMemo } from "react";

/**
 * A flat varnished yellow hardwood metre stick lying face up on y = 0,
 * spanning from x = 0 to x = `length` metres, with brass end caps at both
 * ends and sharp black centimetre graduations printed along its far (-z) edge.
 *
 * @param length - Total length of the metre rule, in metres (defaults to 1)
 */
export function Stick({ length = 1 }: { readonly length?: number }) {
  const format = usePrintNumber();
  const sheet = useMemo(
    () => stickSheet(length, INSTRUMENT_COLORS.scaleInk, format),
    [format, length]
  );
  const woodLength = Math.max(0.02, length - STICK.cap * 2);

  return (
    <group>
      <RoundedBox
        args={[woodLength, STICK.thick, STICK.wide]}
        castShadow
        position={[length / 2, STICK.thick / 2, 0]}
        radius={0.0008}
        receiveShadow
        smoothness={2}
      >
        <SurfaceMaterial
          bump={0.22}
          coat={0.45}
          color={INSTRUMENT_COLORS.metreRule}
          repeat={[3, 0.35]}
          roughness={0.44}
          surface="wood"
        />
      </RoundedBox>
      <RoundedBox
        args={[STICK.cap, STICK.thick + 0.0004, STICK.wide + 0.0004]}
        castShadow
        position={[STICK.cap / 2, STICK.thick / 2, 0]}
        radius={0.0006}
        receiveShadow
        smoothness={2}
      >
        <Matter of="brass" />
      </RoundedBox>
      <RoundedBox
        args={[STICK.cap, STICK.thick + 0.0004, STICK.wide + 0.0004]}
        castShadow
        position={[length - STICK.cap / 2, STICK.thick / 2, 0]}
        radius={0.0006}
        receiveShadow
        smoothness={2}
      >
        <Matter of="brass" />
      </RoundedBox>
      <group
        position={[length / 2, STICK.thick + 0.0006, 0]}
        rotation={[-Math.PI / 2, 0, 0]}
      >
        <PrintFace sheet={sheet} stock="ink" />
      </group>
    </group>
  );
}
