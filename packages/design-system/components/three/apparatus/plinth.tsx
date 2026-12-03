import { RoundedBox } from "@react-three/drei";
import { Matter } from "@repo/design-system/components/three/matter/material";
import { SurfaceMaterial } from "@repo/design-system/components/three/surface/material";
import { LABWARE_COLORS } from "@repo/design-system/lib/material/labware";
import { Array as Arr } from "effect";

/** Rubber foot and ceramic cap dimensions of a bench riser plinth, in metres. */
const PLINTH = {
  cap: 0.003,
  footInset: 0.012,
  footRadius: 0.005,
  footThick: 0.003,
} as const;

/**
 * A laboratory bench riser plinth standing on y = 0, lifting glassware to
 * `height` metres above the bench so low-angle eye readings remain clear of
 * the tabletop. Its ceramic top surface lies at y = `height` with four rubber
 * feet resting squarely on y = 0.
 *
 * @param height - Total lift from y = 0 to the top surface, in metres
 * @param side - Width and depth of the square platform, in metres
 */
export function Plinth({
  height,
  side,
}: {
  readonly height: number;
  readonly side: number;
}) {
  const slabHeight = Math.max(0.008, height - PLINTH.footThick - PLINTH.cap);
  const footOffset = Math.max(PLINTH.footRadius, side / 2 - PLINTH.footInset);
  const corners = [
    [-1, -1],
    [1, -1],
    [-1, 1],
    [1, 1],
  ] as const;

  return (
    <group>
      <RoundedBox
        args={[side, slabHeight, side]}
        castShadow
        position={[0, PLINTH.footThick + slabHeight / 2, 0]}
        radius={0.0025}
        receiveShadow
        smoothness={3}
      >
        <Matter of="oak" />
      </RoundedBox>
      <RoundedBox
        args={[side - 0.004, PLINTH.cap, side - 0.004]}
        castShadow
        position={[0, PLINTH.footThick + slabHeight + PLINTH.cap / 2, 0]}
        radius={0.0008}
        receiveShadow
        smoothness={2}
      >
        <SurfaceMaterial
          coat={0.65}
          color={LABWARE_COLORS.tile}
          repeat={[2, 2]}
          roughness={0.38}
          surface="ceramic"
        />
      </RoundedBox>
      {Arr.map(corners, ([sx, sz]) => (
        <mesh
          castShadow
          key={`${sx}-${sz}`}
          position={[sx * footOffset, PLINTH.footThick / 2, sz * footOffset]}
          receiveShadow
        >
          <cylinderGeometry
            args={[PLINTH.footRadius, PLINTH.footRadius, PLINTH.footThick, 16]}
          />
          <SurfaceMaterial
            color={LABWARE_COLORS.rubber}
            roughness={0.88}
            surface="rubber"
          />
        </mesh>
      ))}
    </group>
  );
}
