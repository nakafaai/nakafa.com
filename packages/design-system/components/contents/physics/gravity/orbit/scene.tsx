import { useFrame } from "@react-three/fiber";
import { Craft } from "@repo/design-system/components/contents/physics/gravity/craft";
import { useSimulationClock } from "@repo/design-system/components/contents/simulation/clock";
import { InlineMath } from "@repo/design-system/components/markdown/math";
import { GuideLine } from "@repo/design-system/components/three/apparatus/guide";
import { CameraControls } from "@repo/design-system/components/three/camera/controls";
import { CameraBounds } from "@repo/design-system/components/three/camera/framing";
import {
  Air,
  Planet,
} from "@repo/design-system/components/three/habitat/planet";
import { Stars } from "@repo/design-system/components/three/habitat/sky";
import { ThreeLabel } from "@repo/design-system/components/three/label";
import { useStage } from "@repo/design-system/components/three/stage/context";
import { Array as Arr, Schema } from "effect";
import { useMemo, useRef } from "react";
import type { Group } from "three";

/** Wall seconds the slower satellite takes for one lap. */
const LAP_SECONDS = 10;

/** The Earth's own period of turning, in hours: one sidereal day. */
const DAY_HOURS = 23.93;

/** How long each satellite is drawn, in Earth radii from its engine to the tip of its solar wing. */
const CRAFT = 0.7;

/**
 * How far the Earth's axis leans back from the orbits' axis, in radians: the
 * orbits are inclined to the equator, as most real orbits are, so the camera
 * sees the tropics rather than the polar ice.
 */
const INCLINATION = 0.9;

/** How many points draw each orbit's circle. */
const RING_POINTS = 160;

/** The air's depth over the limb and the reach of its haze, in Earth radii. */
const AIR = { depth: 0.014, reach: 1.14 } as const;

/** How far away the stars stand, in Earth radii. */
const STAR_DISTANCE = 120;

/** Where the camera looks from: above the orbits' plane and to the south, its distance fitted to the frame. */
const VIEW = [0, 9, 4.6] as const;

/** One satellite: its name, its orbital radius in Earth radii, its period in hours, and its colour. */
const OrbiterSchema = Schema.Struct({
  color: Schema.String,
  name: Schema.String,
  period: Schema.Finite,
  radius: Schema.Finite,
});
type Orbiter = typeof OrbiterSchema.Type;

/** A circle of `radius` round the Earth's centre in the plane of the orbits. */
function ringPoints(radius: number) {
  return Arr.makeBy(RING_POINTS + 1, (index) => {
    const angle = (index / RING_POINTS) * Math.PI * 2;
    return [Math.cos(angle) * radius, 0, -Math.sin(angle) * radius] as const;
  });
}

/**
 * Two satellites in circular orbits round the Earth, to scale, against the
 * stars. Each orbit is drawn as a ring with its radius from the Earth's
 * centre, the line the reader measures for Kepler's law, drawn right through
 * the Earth. The satellites lap at the pace their periods set, the nearer
 * faster, and the Earth turns once a sidereal day on the same clock.
 */
export function OrbitScene({
  satellites,
}: {
  /** The known satellite first, then the other. */
  readonly satellites: readonly [Orbiter, Orbiter];
}) {
  const { sun } = useStage();
  const earth = useRef<Group>(null);
  const crafts = useRef<(Group | null)[]>([]);
  const clock = useSimulationClock(0);
  const widest = Math.max(satellites[0].radius, satellites[1].radius);
  const slowest = Math.max(satellites[0].period, satellites[1].period);
  const rings = useMemo(
    () => Arr.map(satellites, (satellite) => ringPoints(satellite.radius)),
    [satellites]
  );

  useFrame((_, delta) => {
    const hours = (clock.advance(delta) / LAP_SECONDS) * slowest;
    earth.current?.rotation.set(0, (hours / DAY_HOURS) * Math.PI * 2, 0);
    Arr.forEach(satellites, (satellite, index) => {
      const craft = crafts.current[index];
      if (craft === null || craft === undefined) {
        return;
      }
      const angle =
        (hours / satellite.period) * Math.PI * 2 + 0.9 + index * Math.PI;
      craft.position.set(
        Math.cos(angle) * satellite.radius,
        0,
        -Math.sin(angle) * satellite.radius
      );
      craft.rotation.set(0, angle, 0);
    });
  });

  return (
    <group>
      <CameraControls
        cameraPosition={VIEW}
        cameraTarget={[0, 0, 0]}
        fov={30}
        framing="content"
      />
      <CameraBounds exclude>
        <Stars radius={STAR_DISTANCE} />
        <Air depth={AIR.depth} radius={1} reach={AIR.reach} sun={sun} />
      </CameraBounds>
      <CameraBounds
        bounds={{
          center: [0, 0, 0],
          kind: "ring",
          normal: [0, 1, 0],
          radius: widest + CRAFT,
        }}
      >
        <group rotation={[-INCLINATION, 0, 0]}>
          <group ref={earth}>
            <Planet body="earth" radius={1} sun={sun} />
          </group>
        </group>
        {Arr.map(satellites, (satellite, index) => (
          <group key={satellite.name}>
            <GuideLine
              color={satellite.color}
              lineWidth={2}
              opacity={0.75}
              points={rings[index] ?? []}
            />
            <GuideLine
              color={satellite.color}
              depthTest={false}
              lineWidth={3}
              points={[
                [0, 0, 0],
                [(index === 0 ? 1 : -1) * satellite.radius, 0, 0],
              ]}
            />
            <ThreeLabel
              anchorX="center"
              anchorY="bottom"
              color={satellite.color}
              fontSize="compact"
              position={[
                (index === 0 ? 1 : -1) * (1 + (satellite.radius - 1) / 2),
                0.08,
                0,
              ]}
            >
              <InlineMath math={`${satellite.radius}R`} />
            </ThreeLabel>
            <group
              ref={(group) => {
                crafts.current[index] = group;
              }}
            >
              <Craft length={CRAFT} />
              <ThreeLabel
                anchorX="left"
                anchorY="bottom"
                color={satellite.color}
                fontSize="compact"
                position={[0, CRAFT * 1.15, 0]}
              >
                {satellite.name}
              </ThreeLabel>
            </group>
          </group>
        ))}
      </CameraBounds>
    </group>
  );
}
