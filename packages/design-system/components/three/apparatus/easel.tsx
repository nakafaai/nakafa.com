import { RoundedBox } from "@react-three/drei";
import { Sweep } from "@repo/design-system/components/three/form/part";
import { Matter } from "@repo/design-system/components/three/matter/material";
import { SurfaceMaterial } from "@repo/design-system/components/three/surface/material";
import { LABWARE_COLORS } from "@repo/design-system/lib/material/labware";
import { TORCH_COLORS } from "@repo/design-system/lib/material/torch";
import type { ReactNode } from "react";

/** The cast foot the screen stands on: its length, height and width, in metres. */
const FOOT = { deep: 0.12, high: 0.016, long: 0.2 } as const;

/**
 * A white matt projection screen on a stand, standing on y = 0 at its real
 * size: a heavy cast foot, a plated post, and the screen `wide` by `tall`
 * with its middle `height` up, its face looking toward -x, back at whatever
 * throws light on it. What the light lays on the screen goes in its
 * children, which lie in the plane of the face, facing -x.
 *
 * @example
 * <Easel height={0.15} tall={0.26} wide={0.34}><Glow color={warm} size={0.3} /></Easel>
 *
 * @param height - How high the screen's middle is
 * @param tall - The screen's height
 * @param wide - The screen's width, across the bench
 */
export function Easel({
  children,
  height,
  tall,
  wide,
}: {
  readonly children?: ReactNode;
  readonly height: number;
  readonly tall: number;
  readonly wide: number;
}) {
  return (
    <group>
      <RoundedBox
        args={[FOOT.deep, FOOT.high, FOOT.long]}
        castShadow
        position={[0.02, FOOT.high / 2, 0]}
        radius={0.004}
        receiveShadow
        smoothness={3}
      >
        <SurfaceMaterial
          bump={0.9}
          coat={0.2}
          color={LABWARE_COLORS.castIron}
          repeat={[2, 2]}
          roughness={0.7}
          surface="cast"
        />
      </RoundedBox>
      <mesh castShadow>
        <Sweep
          ends="round"
          path={[
            [0.02, FOOT.high, 0],
            [0.02, height - tall / 2 + 0.01, 0],
          ]}
          radius={0.0055}
        />
        <Matter finish="polished" of="chrome" />
      </mesh>
      <group position={[0.012, height, 0]}>
        <RoundedBox
          args={[0.008, tall, wide]}
          castShadow
          radius={0.003}
          receiveShadow
          smoothness={3}
        >
          <SurfaceMaterial
            bump={0.3}
            color={TORCH_COLORS.screen}
            repeat={[wide * 20, tall * 20]}
            roughness={0.95}
            surface="paper"
          />
        </RoundedBox>
        <group position={[-0.0045, 0, 0]} rotation={[0, -Math.PI / 2, 0]}>
          {children}
        </group>
      </group>
    </group>
  );
}
