import { useFrame } from "@react-three/fiber";
import type { Orbit } from "@repo/design-system/components/contents/physics/kinematics/orbit/satellite";
import {
  OrbitSchema,
  orbitMotion,
  orbitView,
} from "@repo/design-system/components/contents/physics/kinematics/orbit/satellite";
import { useQuantity } from "@repo/design-system/components/contents/simulation/quantity";
import { simulationStep } from "@repo/design-system/components/contents/simulation/ticker";
import { InlineMath } from "@repo/design-system/components/markdown/math";
import { GuideLine } from "@repo/design-system/components/three/apparatus/guide";
import { CameraControls } from "@repo/design-system/components/three/camera/controls";
import { CameraBounds } from "@repo/design-system/components/three/camera/framing";
import {
  Air,
  Planet,
} from "@repo/design-system/components/three/habitat/planet";
import { Satellite } from "@repo/design-system/components/three/habitat/satellite";
import { Stars } from "@repo/design-system/components/three/habitat/sky";
import { ThreeLabel } from "@repo/design-system/components/three/label";
import { OverlayVector } from "@repo/design-system/components/three/overlay/vector";
import { threeSceneFrameVariants } from "@repo/design-system/components/three/scene";
import { ScienceStage } from "@repo/design-system/components/three/stage";
import { useStage } from "@repo/design-system/components/three/stage/context";
import {
  ToggleGroup,
  ToggleGroupItem,
} from "@repo/design-system/components/ui/toggle-group";
import {
  useVisualScene,
  useVisualStop,
  VisualCard,
  VisualCardBody,
  VisualCardFacts,
  VisualCardFooter,
  VisualCardHeader,
  VisualCardToolbar,
} from "@repo/design-system/components/visual/card";
import { VisualFactTabular } from "@repo/design-system/components/visual/fact";
import { VisualCardSceneActions } from "@repo/design-system/components/visual/scene";
import { getColor } from "@repo/design-system/lib/color";
import { PLOT_COLORS } from "@repo/design-system/lib/plot";
import { Array as Arr, Schema } from "effect";
import type { ReactNode } from "react";
import { Suspense, useMemo, useRef, useState } from "react";
import type { Group } from "three";

/** Every orbit plays one lap in this many wall seconds, whatever its real period. */
const LAP_SECONDS = 8;

/** How high above the plane of the orbits the camera looks down, in radians. */
const ELEVATION = (38 * Math.PI) / 180;

/** The camera's vertical angle of view, in degrees. */
const VIEW = 36;

/** How many points draw the ring of the orbit: enough that it never shows a corner. */
const RING_POINTS = 160;

/** How thin the air of the limb is, and how far its glow reaches, in Earth radii. */
const AIR = { depth: 0.014, reach: 1.14 } as const;

/** The Earth and its glowing limb, which the frame always holds whole. */
const EARTH_BOUNDS = {
  center: [0, 0, 0],
  kind: "sphere",
  radius: AIR.reach,
} as const;

/** The Terra spacecraft the habitat kit draws spans this many of its own units. */
const CRAFT_SPAN = 1.14;

/** Where the satellite flies in its carrier's frame and how it turns there: nadir toward the Earth, flying along -z. */
const CRAFT_TURN = [0, 0, -Math.PI / 2] as const;

/**
 * Where the vectors leave the craft, in craft lengths from its middle: the
 * velocity from its nose, the acceleration from its side facing the Earth,
 * so neither hides the craft it describes.
 */
const NOSE = 0.8;
const FLANK = 0.6;

interface SatelliteOrbitCircularLabProps {
  description: NonNullable<ReactNode>;
  labels: {
    acceleration: ReactNode;
    chooseOrbit: string;
    orbits: Record<Orbit, ReactNode>;
    period: ReactNode;
    radius: ReactNode;
    speed: ReactNode;
    viewLabel: string;
  };
  title: NonNullable<ReactNode>;
}

/**
 * Three real satellites in circular orbits drawn to scale around the
 * Earth: the space station, a GPS satellite, and a geostationary one. Each
 * moves at constant speed along its circle while gravity, pointing at the
 * Earth's centre, supplies its centripetal acceleration v² / r. The Earth
 * turns at its real rate against the lap, so the geostationary craft hangs
 * over one spot of the equator.
 */
export function SatelliteOrbitCircularLab({
  description,
  labels,
  title,
}: SatelliteOrbitCircularLabProps) {
  const [orbit, setOrbit] = useState<Orbit>("station");
  const quantity = useQuantity();
  const motion = orbitMotion(orbit);
  const view = orbitView(orbit);
  const isOrbit = Schema.is(OrbitSchema);
  const hours = motion.period / 3600;

  return (
    <VisualCard
      onReset={() => {
        setOrbit("station");
      }}
    >
      <VisualCardHeader description={description} title={title} />
      <VisualCardToolbar>
        <ToggleGroup
          aria-label={labels.chooseOrbit}
          gridColumns="3"
          onValueChange={(value) => {
            if (isOrbit(value)) {
              setOrbit(value);
            }
          }}
          type="single"
          value={orbit}
          variant="outline"
        >
          {Arr.map(OrbitSchema.literals, (option) => (
            <ToggleGroupItem key={option} value={option}>
              {labels.orbits[option]}
            </ToggleGroupItem>
          ))}
        </ToggleGroup>
      </VisualCardToolbar>
      <VisualCardBody
        aria-label={labels.viewLabel}
        className={threeSceneFrameVariants()}
        render={<section />}
      >
        <ScienceStage
          frameloop="always"
          reach={view.ring * 1.6}
          setting="space"
        >
          <Suspense fallback={null}>
            <CameraControls
              cameraPosition={[
                0,
                Math.sin(ELEVATION) * view.ring * 4,
                Math.cos(ELEVATION) * view.ring * 4,
              ]}
              cameraTarget={[0, 0, 0]}
              fov={VIEW}
              framing="content"
              resetKey={orbit}
            />
            <OrbitScene orbit={orbit} />
          </Suspense>
        </ScienceStage>
      </VisualCardBody>
      <VisualCardSceneActions />
      <VisualCardFooter>
        <VisualCardFacts>
          <VisualFactTabular
            label={labels.radius}
            value={
              <InlineMath
                math={quantity(motion.radius / 1000, "\\text{ km}", 0)}
              />
            }
          />
          <VisualFactTabular
            label={labels.speed}
            value={
              <span style={{ color: PLOT_COLORS.teal }}>
                <InlineMath
                  math={`v=${quantity(motion.speed / 1000, "\\text{ km/s}", 2)}`}
                />
              </span>
            }
          />
          <VisualFactTabular
            label={labels.period}
            value={
              <InlineMath
                math={
                  hours < 2
                    ? quantity(motion.period / 60, "\\text{ min}", 1)
                    : quantity(hours, "\\text{ h}", 2)
                }
              />
            }
          />
          <VisualFactTabular
            label={labels.acceleration}
            value={
              <span style={{ color: PLOT_COLORS.fuchsia }}>
                <InlineMath
                  math={`a=${quantity(motion.acceleration, "\\text{ m/s}^2", 2)}`}
                />
              </span>
            }
          />
        </VisualCardFacts>
      </VisualCardFooter>
    </VisualCard>
  );
}

/**
 * The Earth turning against the stars with its thin bright limb, the ring
 * of the orbit drawn to the same scale, and the satellite flying round it
 * with its velocity along the ring and its acceleration, which is gravity,
 * pointing at the Earth's centre. The Earth's radius is the scene's unit.
 */
function OrbitScene({ orbit }: { readonly orbit: Orbit }) {
  const { sun } = useStage();
  const playing = useVisualScene((card) => card.playing, false);
  const view = orbitView(orbit);
  const earth = useRef<Group>(null);
  const carrier = useRef<Group>(null);
  const laps = useRef(0);
  const ring = useMemo(
    () =>
      Arr.makeBy(RING_POINTS + 1, (index) => {
        const around = (index / RING_POINTS) * 2 * Math.PI;
        return [
          view.ring * Math.cos(around),
          0,
          view.ring * Math.sin(around),
        ] as const;
      }),
    [view.ring]
  );
  const speed = useMemo(
    () => ({
      from: [0, 0, -view.craft * NOSE] as const,
      to: [0, 0, -view.craft * NOSE - view.speed] as const,
    }),
    [view.craft, view.speed]
  );
  const pull = useMemo(
    () => ({
      from: [-view.craft * FLANK, 0, 0] as const,
      to: [-view.craft * FLANK - view.pull, 0, 0] as const,
    }),
    [view.craft, view.pull]
  );
  useVisualStop(() => {
    laps.current = 0;
  });

  useFrame((_, delta) => {
    if (playing) {
      laps.current += simulationStep(delta) / LAP_SECONDS;
    }
    const turn = 2 * Math.PI * laps.current;
    carrier.current?.rotation.set(0, turn, 0);
    earth.current?.rotation.set(0, turn * view.spin, 0);
  });

  return (
    <>
      <CameraBounds exclude>
        <Stars radius={view.ring * 30} />
        <Air
          depth={AIR.depth}
          radius={1}
          reach={AIR.reach}
          strength={0.9}
          sun={sun}
        />
      </CameraBounds>
      <CameraBounds
        bounds={{
          center: [0, 0, 0],
          kind: "ring",
          normal: [0, 1, 0],
          radius: Math.hypot(view.ring, view.speed + view.ring * 0.22),
        }}
      >
        <GuideLine
          color={getColor("SLATE", 200)}
          lineWidth={1.6}
          opacity={0.7}
          points={ring}
        />
      </CameraBounds>
      <CameraBounds bounds={EARTH_BOUNDS}>
        <group ref={earth}>
          <Planet body="earth" radius={1} sun={sun} />
        </group>
      </CameraBounds>
      <group ref={carrier}>
        <group position={[view.ring, 0, 0]}>
          <group rotation={CRAFT_TURN} scale={view.craft / CRAFT_SPAN}>
            <Satellite />
          </group>
          <OverlayVector
            color={PLOT_COLORS.teal}
            from={speed.from}
            thick={view.ring * 0.009}
            to={speed.to}
          />
          <OverlayVector
            color={PLOT_COLORS.fuchsia}
            from={pull.from}
            thick={view.ring * 0.009}
            to={pull.to}
          />
          <ThreeLabel
            color={PLOT_COLORS.teal}
            fontSize="reading"
            minimumFontSize={18}
            outlineColor={getColor("SLATE", 800)}
            outlineWidth={0.05}
            position={[view.ring * 0.07, 0, speed.to[2] - view.ring * 0.07]}
          >
            <InlineMath math="\vec{v}" />
          </ThreeLabel>
          <ThreeLabel
            color={PLOT_COLORS.fuchsia}
            fontSize="reading"
            minimumFontSize={18}
            outlineColor={getColor("SLATE", 800)}
            outlineWidth={0.05}
            position={[pull.to[0] - view.ring * 0.07, 0, view.ring * 0.06]}
          >
            <InlineMath math="\vec{a}" />
          </ThreeLabel>
        </group>
      </group>
    </>
  );
}
