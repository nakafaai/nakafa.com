import { kiteGeometry } from "@repo/design-system/components/three/habitat/kite";
import { ORIENTEERING_COLORS } from "@repo/design-system/lib/material/orienteering";
import { useEffect, useMemo } from "react";
import { CylinderGeometry, DoubleSide } from "three";

/** How high the kite's top edge hangs over the grass, in metres. */
export const CONTROL_HEIGHT = 0.95;

/** The stake's radius and how far it stands over the kite's top, in metres. */
const STAKE_RADIUS = 0.011;
const STAKE_OVER = 0.08;

/**
 * An orienteering control at real size, as a course setter plants one in a
 * park: a galvanised stake pushed into the grass with the white and orange
 * kite hung from its top, so a runner sees one square face from any side.
 * Its foot stands at the origin.
 */
export function Control() {
  const kite = useMemo(
    () =>
      kiteGeometry(
        ORIENTEERING_COLORS.kiteWhite,
        ORIENTEERING_COLORS.kiteOrange
      ),
    []
  );
  const stake = useMemo(() => {
    const post = new CylinderGeometry(
      STAKE_RADIUS,
      STAKE_RADIUS,
      CONTROL_HEIGHT + STAKE_OVER,
      8
    );
    post.translate(0, (CONTROL_HEIGHT + STAKE_OVER) / 2, 0);
    return post;
  }, []);
  useEffect(
    () => () => {
      kite.dispose();
      stake.dispose();
    },
    [kite, stake]
  );

  return (
    <group>
      <mesh castShadow geometry={stake}>
        <meshStandardMaterial
          color={ORIENTEERING_COLORS.stake}
          metalness={0.7}
          roughness={0.4}
        />
      </mesh>
      <mesh castShadow geometry={kite} position={[0, CONTROL_HEIGHT, 0]}>
        <meshStandardMaterial roughness={0.85} side={DoubleSide} vertexColors />
      </mesh>
    </group>
  );
}
