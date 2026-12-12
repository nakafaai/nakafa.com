import { Billboard, RoundedBox } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import { INSTRUMENT_COLORS } from "@repo/design-system/lib/material/instrument";
import { useRef } from "react";
import type { Mesh } from "three";

/** How far the column's fill stands inside its case, as a share of the case's width. */
const INSET = 0.18;

/** The least the fill shows, as a share of its full height, so an empty gauge still reads as a gauge. */
const FLOOR = 0.02;

/**
 * A level gauge drawn beside a scene as a mark on the picture, never as part
 * of it: an upright dark column that always faces the camera, `width` by
 * `height`, with its middle at the origin, filled in `color` from its foot
 * up to the level that `level()` reads on every frame, from 0 to 1.
 *
 * @param color - The colour of the fill
 * @param height - How tall the column is, in the scene's units
 * @param level - The level to show on this frame, from 0 (empty) to 1 (full)
 * @param width - How wide the column is, in the scene's units
 */
export function Gauge({
  color,
  height,
  level,
  width,
}: {
  readonly color: string;
  readonly height: number;
  readonly level: () => number;
  readonly width: number;
}) {
  const fill = useRef<Mesh>(null);
  const inset = width * INSET;
  const inner = { height: height - inset * 2, width: width - inset * 2 };

  useFrame(() => {
    const mesh = fill.current;
    if (!mesh) {
      return;
    }
    const share = Math.min(1, Math.max(FLOOR, level()));
    mesh.scale.y = share;
    mesh.position.y = -inner.height / 2 + (inner.height * share) / 2;
  });

  return (
    <Billboard>
      <RoundedBox
        args={[width, height, width * 0.2]}
        radius={width * 0.12}
        smoothness={3}
      >
        <meshBasicMaterial color={INSTRUMENT_COLORS.caseShell} />
      </RoundedBox>
      <mesh position={[0, 0, width * 0.101]}>
        <planeGeometry args={[inner.width, inner.height]} />
        <meshBasicMaterial color={INSTRUMENT_COLORS.graphite} />
      </mesh>
      <mesh position={[0, 0, width * 0.102]} ref={fill}>
        <planeGeometry args={[inner.width, inner.height]} />
        <meshBasicMaterial color={color} toneMapped={false} />
      </mesh>
    </Billboard>
  );
}
