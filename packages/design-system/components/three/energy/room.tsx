import { Matter } from "@repo/design-system/components/three/matter/material";
import { SurfaceMaterial } from "@repo/design-system/components/three/surface/material";
import { ENERGY_COLORS } from "@repo/design-system/lib/material/energy";

/** The skirting board along the foot of the wall: its height and how far it stands out. */
const SKIRTING = { high: 0.09, out: 0.016 } as const;

/**
 * The plastered wall of a room in a home, its face on z = 0 looking toward
 * +z and its foot on the floor at y = 0, with a painted timber skirting
 * board along the foot. It runs `wide` metres along x and `high` up, wide
 * enough to fill the view behind whatever hangs on it.
 *
 * @param wide - How far the wall runs along x, in metres
 * @param high - How high the wall stands, in metres
 */
export function RoomWall({
  high,
  wide,
}: {
  readonly high: number;
  readonly wide: number;
}) {
  return (
    <group>
      <mesh position={[0, high / 2, -0.06]} receiveShadow>
        <boxGeometry args={[wide, high, 0.12]} />
        <SurfaceMaterial
          color={ENERGY_COLORS.wallPlaster}
          repeat={[Math.round(wide * 1.5), Math.round(high * 1.5)]}
          roughness={0.92}
          surface="paint"
        />
      </mesh>
      <mesh
        castShadow
        position={[0, SKIRTING.high / 2, SKIRTING.out / 2]}
        receiveShadow
      >
        <boxGeometry args={[wide, SKIRTING.high, SKIRTING.out]} />
        <Matter color={ENERGY_COLORS.wallPlaster} of="paint" />
      </mesh>
    </group>
  );
}
