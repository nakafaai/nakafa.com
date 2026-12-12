import { useFrame, useThree } from "@react-three/fiber";
import { simulationStep } from "@repo/design-system/components/contents/simulation/ticker";
import { Sweep } from "@repo/design-system/components/three/form/part";
import type { Point } from "@repo/design-system/components/three/form/path";
import {
  rideOn,
  trackOf,
} from "@repo/design-system/components/three/form/path";
import { Matter } from "@repo/design-system/components/three/matter/material";
import {
  useVisualScene,
  useVisualStop,
} from "@repo/design-system/components/visual/card";
import { MATTER_COLORS } from "@repo/design-system/lib/material/matter";
import { Array as Arr } from "effect";
import { useLayoutEffect, useMemo, useRef } from "react";
import type { Group } from "three";

/**
 * A flow of energy along a cable or a pipe made visible: the cable itself,
 * black and supple, and glowing pulses riding along it in the flow's colour,
 * as many as the flow is strong, moving while the card plays. A still card
 * shows the pulses spread along the cable, so the flow reads without motion.
 *
 * @param path - The cable's line, in scene units
 * @param color - The colour of the energy it carries
 * @param pulses - How many pulses ride the cable at once
 * @param pace - How many laps of the cable a pulse makes each second
 * @param radius - The cable's radius
 * @param bare - Whether the pulses ride along a pipe or line the lab draws itself, so no cable is drawn
 */
export function Current({
  bare = false,
  color,
  pace = 0.35,
  path,
  pulses,
  radius = 0.008,
}: {
  readonly bare?: boolean;
  readonly color: string;
  readonly pace?: number;
  readonly path: readonly Point[];
  readonly pulses: number;
  readonly radius?: number;
}) {
  const riders = useRef<Group>(null);
  const phase = useRef(0);
  const playing = useVisualScene((card) => card.playing, false);
  const invalidate = useThree((state) => state.invalidate);
  const track = useMemo(() => trackOf(path), [path]);
  const shares = useMemo(
    () => Arr.map(Arr.range(0, pulses - 1), (pulse) => pulse / pulses),
    [pulses]
  );

  useLayoutEffect(() => {
    if (riders.current) {
      rideOn(track, riders.current.children, shares, phase.current);
      invalidate();
    }
  }, [invalidate, shares, track]);
  useVisualStop(() => {
    phase.current = 0;
    if (riders.current) {
      rideOn(track, riders.current.children, shares, 0);
    }
    invalidate();
  });
  useFrame((_, delta) => {
    if (!(playing && riders.current)) {
      return;
    }
    phase.current += simulationStep(delta) * pace;
    rideOn(track, riders.current.children, shares, phase.current);
  });

  return (
    <group>
      {bare ? null : (
        <mesh castShadow receiveShadow>
          <Sweep ends="round" path={path} radius={radius} />
          <Matter color={MATTER_COLORS.bakelite} of="plastic" />
        </mesh>
      )}
      <group ref={riders}>
        {Arr.map(shares, (share) => (
          <mesh key={share}>
            <sphereGeometry args={[radius * 2.8, 16, 12]} />
            <Matter color={color} glow={1.1} of="light" />
          </mesh>
        ))}
      </group>
    </group>
  );
}
