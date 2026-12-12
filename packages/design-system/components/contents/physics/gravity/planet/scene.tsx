import { useFrame } from "@react-three/fiber";
import { Craft } from "@repo/design-system/components/contents/physics/gravity/craft";
import { useSimulationClock } from "@repo/design-system/components/contents/simulation/clock";
import { GuideLine } from "@repo/design-system/components/three/apparatus/guide";
import { CameraControls } from "@repo/design-system/components/three/camera/controls";
import { CameraBounds } from "@repo/design-system/components/three/camera/framing";
import {
  Air,
  Planet,
} from "@repo/design-system/components/three/habitat/planet";
import { Stars } from "@repo/design-system/components/three/habitat/sky";
import { World } from "@repo/design-system/components/three/habitat/world";
import { ThreeLabel } from "@repo/design-system/components/three/label";
import { useStage } from "@repo/design-system/components/three/stage/context";
import { PLOT_COLORS } from "@repo/design-system/lib/plot";
import { Array as Arr } from "effect";
import { useMemo, useRef } from "react";
import type { Group } from "three";

/** Wall seconds a satellite skimming the Earth takes for one lap: about 84 minutes of real time. */
const LAP_SECONDS = 4;

/** How far above each surface its satellite skims, as a share of that planet's radius. */
const SKIM = 1.1;

/** How long each satellite is drawn, in Earth radii from its engine to the tip of its solar wing. */
const CRAFT = 0.42;

/** The clear space between the two orbits, in Earth radii. */
const GAP = 0.7;

/** How many points draw each orbit's circle. */
const RING_POINTS = 120;

/** How long each planet takes to turn once, in laps of the Earth's skimming satellite: a day of 24 hours. */
const DAY_LAPS = 17;

/** The air's depth over the limb and the reach of its haze, as shares of the planet's radius. */
const AIR = { depth: 0.014, reach: 1.14 } as const;

/** How far away the stars stand, in Earth radii. */
const STAR_DISTANCE = 120;

/** Where the camera looks from: a little above the plane of the orbits, its distance fitted to the frame. */
const VIEW = [0, 2.6, 9.5] as const;

/** A circle of `radius` round `centre` in the plane of the orbits. */
function ringPoints(centre: number, radius: number) {
  return Arr.makeBy(RING_POINTS + 1, (index) => {
    const angle = (index / RING_POINTS) * Math.PI * 2;
    return [
      centre + Math.cos(angle) * radius,
      0,
      -Math.sin(angle) * radius,
    ] as const;
  });
}

/**
 * The Earth and another planet side by side at one scale against the stars,
 * each with a satellite skimming its surface on a ring just above it. Each
 * satellite laps at the pace its period sets, in step with the other on one
 * clock, so the slower one is plain to see, and both planets turn once a
 * day on the same clock.
 */
export function PlanetScene({
  earthName,
  period,
  planetName,
  radius,
}: {
  /** The Earth's name in the reader's language. */
  readonly earthName: string;
  /** The skimming period at the planet, as a multiple of the Earth's. */
  readonly period: number;
  /** The planet's name. */
  readonly planetName: string;
  /** The planet's radius, in Earth radii. */
  readonly radius: number;
}) {
  const { sun } = useStage();
  const crafts = useRef<(Group | null)[]>([]);
  const spins = useRef<(Group | null)[]>([]);
  const clock = useSimulationClock(0);
  const bodies = useMemo(() => {
    const earth = -(SKIM * radius + GAP / 2);
    const planet = SKIM + GAP / 2;
    const middle = (earth - SKIM + planet + SKIM * radius) / 2;
    return [
      { centre: earth - middle, name: earthName, period: 1, radius: 1 },
      {
        centre: planet - middle,
        name: planetName,
        period,
        radius,
      },
    ] as const;
  }, [earthName, period, planetName, radius]);
  const rings = useMemo(
    () =>
      Arr.map(bodies, (body) => ringPoints(body.centre, SKIM * body.radius)),
    [bodies]
  );
  const left = bodies[0].centre - SKIM * bodies[0].radius;
  const right = bodies[1].centre + SKIM * bodies[1].radius;
  const tall = SKIM * Math.max(1, radius);

  useFrame((_, delta) => {
    const laps = clock.advance(delta) / LAP_SECONDS;
    Arr.forEach(bodies, (body, index) => {
      spins.current[index]?.rotation.set(0, (laps / DAY_LAPS) * Math.PI * 2, 0);
      const craft = crafts.current[index];
      if (craft === null || craft === undefined) {
        return;
      }
      const angle = (laps / body.period) * Math.PI * 2 + 2.2;
      craft.position.set(
        body.centre + Math.cos(angle) * SKIM * body.radius,
        0,
        -Math.sin(angle) * SKIM * body.radius
      );
      craft.rotation.set(0, angle, 0);
    });
  });

  return (
    <group>
      <CameraControls
        cameraPosition={VIEW}
        cameraTarget={[0, 0, 0]}
        fov={26}
        framing="content"
      />
      <CameraBounds exclude>
        <Stars radius={STAR_DISTANCE} />
        <group position={[bodies[0].centre, 0, 0]}>
          <Air depth={AIR.depth} radius={1} reach={AIR.reach} sun={sun} />
        </group>
        <group position={[bodies[1].centre, 0, 0]}>
          <Air
            depth={AIR.depth * radius}
            radius={radius}
            reach={AIR.reach * radius}
            strength={0.55}
            sun={sun}
          />
        </group>
      </CameraBounds>
      <CameraBounds
        bounds={{
          x: { max: right, min: left },
          y: { max: tall, min: -tall },
          z: { max: tall, min: -tall },
        }}
      >
        {Arr.map(bodies, (body, index) => (
          <group key={body.name}>
            <group position={[body.centre, 0, 0]} rotation={[0.41, 0, 0.12]}>
              <group
                ref={(group) => {
                  spins.current[index] = group;
                }}
              >
                {index === 0 ? (
                  <Planet body="earth" radius={1} sun={sun} />
                ) : (
                  <World radius={body.radius} sun={sun} />
                )}
              </group>
            </group>
            <GuideLine
              color={PLOT_COLORS.teal}
              lineWidth={2}
              opacity={0.8}
              points={rings[index] ?? []}
            />
            <group
              ref={(group) => {
                crafts.current[index] = group;
              }}
            >
              <Craft length={CRAFT} />
            </group>
            <ThreeLabel
              anchorX="center"
              anchorY="top"
              color={PLOT_COLORS.teal}
              fontSize="compact"
              position={[body.centre, -SKIM * body.radius - 0.08, 0]}
            >
              {body.name}
            </ThreeLabel>
          </group>
        ))}
      </CameraBounds>
    </group>
  );
}
