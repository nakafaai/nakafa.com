import { useFrame } from "@react-three/fiber";
import type { Walk } from "@repo/design-system/components/contents/physics/kinematics/walk/route";
import {
  WalkSchema,
  walkDuration,
  walkFrame,
  walkLength,
  walkReading,
  walkTrail,
} from "@repo/design-system/components/contents/physics/kinematics/walk/route";
import { useQuantity } from "@repo/design-system/components/contents/simulation/quantity";
import { SimulationTicker } from "@repo/design-system/components/contents/simulation/ticker";
import { useTimeline } from "@repo/design-system/components/contents/simulation/timeline";
import { InlineMath } from "@repo/design-system/components/markdown/math";
import { CameraControls } from "@repo/design-system/components/three/camera/controls";
import { CameraBounds } from "@repo/design-system/components/three/camera/framing";
import { ThreeLabel } from "@repo/design-system/components/three/label";
import { Dot } from "@repo/design-system/components/three/optic/mark";
import { OverlayTrail } from "@repo/design-system/components/three/overlay/trail";
import { OverlayVector } from "@repo/design-system/components/three/overlay/vector";
import { threeSceneFrameVariants } from "@repo/design-system/components/three/scene";
import { ScienceStage } from "@repo/design-system/components/three/stage";
import { Town } from "@repo/design-system/components/three/stage/town";
import {
  VisualCard,
  VisualCardBody,
  VisualCardFacts,
  VisualCardFooter,
  VisualCardHeader,
} from "@repo/design-system/components/visual/card";
import { VisualFactTabular } from "@repo/design-system/components/visual/fact";
import { VisualCardSceneActions } from "@repo/design-system/components/visual/scene";
import { getColor } from "@repo/design-system/lib/color";
import { PLOT_COLORS } from "@repo/design-system/lib/plot";
import { Schema } from "effect";
import type { ReactNode } from "react";
import { Suspense, useMemo, useRef } from "react";
import type { Group } from "three";

/** The length of one town block, street to street, in metres. */
const BLOCK = 100;

/** How long the walk plays, in wall seconds, whatever its real length. */
const PLAY_SECONDS = 8;

/** How high over the streets the teaching marks lie, in metres: they are drawn over every roof whatever their height. */
const MARKS = 0.5;

/** Where the walk starts, on the street corner it leaves. */
const START = [0, MARKS, 0] as const;


interface CityWalkDisplacementLabProps {
  description: NonNullable<ReactNode>;
  labels: {
    averageSpeed: ReactNode;
    averageVelocity: ReactNode;
    displacement: ReactNode;
    distance: ReactNode;
    time: ReactNode;
    viewLabel: string;
  };
  /** The straight legs of the walk, east and north in metres, along the town's 100 m streets. */
  legs: Walk["legs"];
  /** The walking pace, in m/s. */
  pace: number;
  title: NonNullable<ReactNode>;
}

/**
 * A walk through a town seen from a drone: the walker follows the streets
 * leg by leg while the card adds up the path length and draws the
 * displacement as one straight arrow from the start. A detour makes the path
 * longer than the displacement; a loop back home makes the displacement,
 * and the average velocity, zero.
 */
export function CityWalkDisplacementLab({
  description,
  labels,
  legs,
  pace,
  title,
}: CityWalkDisplacementLabProps) {
  const quantity = useQuantity();
  const walk = useMemo(
    () => Schema.decodeSync(WalkSchema)({ legs, pace }),
    [legs, pace]
  );
  const end = walkReading(walk, walkDuration(walk));
  const bounds = walkFrame(walk, BLOCK * 0.5);
  const span = {
    x: bounds.x.max - bounds.x.min,
    z: bounds.z.max - bounds.z.min,
  };
  const middle = {
    x: (bounds.x.max + bounds.x.min) / 2,
    z: (bounds.z.max + bounds.z.min) / 2,
  };

  return (
    <VisualCard>
      <VisualCardHeader description={description} title={title} />
      <VisualCardBody
        aria-label={labels.viewLabel}
        className={threeSceneFrameVariants()}
        render={<section />}
      >
        <ScienceStage
          floor={0}
          frameloop="always"
          ground="grass"
          reach={Math.max(span.x, span.z) * 0.8}
          setting="field"
        >
          <Suspense fallback={null}>
            <CameraControls
              cameraPosition={[
                middle.x,
                Math.max(span.x, span.z) * 1.6,
                middle.z + Math.max(span.x, span.z) * 0.75,
              ]}
              cameraTarget={[middle.x, 0, middle.z]}
              fov={34}
              framing="content"
              maxPolarAngle={Math.PI / 2 - 0.25}
            />
            <TownScene walk={walk} />
          </Suspense>
        </ScienceStage>
      </VisualCardBody>
      <VisualCardSceneActions />
      <VisualCardFooter>
        <VisualCardFacts>
          <VisualFactTabular
            label={labels.distance}
            value={
              <span style={{ color: PLOT_COLORS.amber }}>
                <InlineMath
                  math={`s=${quantity(end.walked, "\\text{ m}", 0)}`}
                />
              </span>
            }
          />
          <VisualFactTabular
            label={labels.displacement}
            value={
              <span style={{ color: PLOT_COLORS.violet }}>
                <InlineMath
                  math={`|\\Delta\\vec{r}|=${quantity(end.displacement, "\\text{ m}", 0)}`}
                />
              </span>
            }
          />
          <VisualFactTabular
            label={labels.time}
            value={<InlineMath math={quantity(end.elapsed, "\\text{ s}", 0)} />}
          />
          <VisualFactTabular
            label={labels.averageSpeed}
            value={
              <InlineMath
                math={quantity(end.averageSpeed, "\\text{ m/s}", 2)}
              />
            }
          />
          <VisualFactTabular
            label={labels.averageVelocity}
            value={
              <InlineMath
                math={quantity(end.averageVelocity, "\\text{ m/s}", 2)}
              />
            }
          />
        </VisualCardFacts>
      </VisualCardFooter>
    </VisualCard>
  );
}


/**
 * The town from a drone with the walk on it: the whole route laid out in
 * white, the path walked so far in amber over it, the start ringed in teal,
 * the walker, and the displacement in violet, straight from the start to
 * where the walker stands.
 */
function TownScene({ walk }: { readonly walk: Walk }) {
  const duration = walkDuration(walk);
  const { advance, playing } = useTimeline(0, PLAY_SECONDS);
  const trail = useMemo(() => walkTrail(walk), [walk]);
  const bounds = useMemo(() => walkFrame(walk, BLOCK * 0.5), [walk]);
  const area = useMemo(
    () => ({
      x: [bounds.x.min - BLOCK * 3, bounds.x.max + BLOCK * 3] as const,
      z: [bounds.z.min - BLOCK * 3, bounds.z.max + BLOCK * 3] as const,
    }),
    [bounds]
  );
  const walked = useRef(walkLength(walk));
  const here = useRef<[number, number, number]>([0, MARKS, 0]);
  const walker = useRef<Group>(null);
  const middle = useRef<Group>(null);

  useFrame((_, delta) => {
    const time = (advance(delta) / PLAY_SECONDS) * duration;
    const reading = walkReading(walk, time);
    walked.current = reading.walked;
    here.current[0] = reading.end.east;
    here.current[2] = -reading.end.north;
    walker.current?.position.set(reading.end.east, MARKS, -reading.end.north);
    middle.current?.position.set(
      reading.end.east / 2,
      MARKS,
      -reading.end.north / 2
    );
  });

  return (
    <>
      <SimulationTicker running={playing} />
      <Town area={area} block={BLOCK} />
      <CameraBounds bounds={bounds}>
        <OverlayTrail
          color={getColor("SLATE", 50)}
          height={MARKS}
          opacity={0.55}
          path={trail}
          reached={() => Number.POSITIVE_INFINITY}
          width={4}
        />
        <OverlayTrail
          color={PLOT_COLORS.amber}
          height={MARKS}
          path={trail}
          reached={() => walked.current}
          width={6}
        />
        <OverlayVector
          color={PLOT_COLORS.violet}
          from={START}
          thick={2.6}
          to={() => here.current}
        />
        <group position={[0, MARKS, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <Dot color={PLOT_COLORS.teal} size={9} />
          <Dot color={getColor("SLATE", 50)} size={6} />
        </group>
        <group ref={walker}>
          <group rotation={[-Math.PI / 2, 0, 0]}>
            <Dot color={getColor("SLATE", 800)} size={9} />
            <Dot color={PLOT_COLORS.pink} size={6.5} />
          </group>
        </group>
        <group ref={middle}>
          <ThreeLabel
            anchorY="bottom"
            color={PLOT_COLORS.violet}
            fontSize="reading"
            minimumFontSize={18}
            outlineColor={getColor("SLATE", 50)}
            outlineWidth={0.05}
            position={[0, 0, -14]}
          >
            <InlineMath math="\Delta\vec{r}" />
          </ThreeLabel>
        </group>
      </CameraBounds>
    </>
  );
}
