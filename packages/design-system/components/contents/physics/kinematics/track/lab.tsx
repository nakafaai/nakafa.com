import { useFrame } from "@react-three/fiber";
import type { TrackStop } from "@repo/design-system/components/contents/physics/kinematics/track/lap";
import {
  LAP,
  TrackStopSchema,
  trackDisplacement,
  trackPlace,
} from "@repo/design-system/components/contents/physics/kinematics/track/lap";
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
import {
  ATHLETICS,
  AthleticsTrack,
} from "@repo/design-system/components/three/stage/stadium";
import {
  ToggleGroup,
  ToggleGroupItem,
} from "@repo/design-system/components/ui/toggle-group";
import {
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
import { Suspense, useRef, useState } from "react";
import type { Group } from "three";

/** How long a run to the chosen stop plays, in wall seconds per 100 m. */
const PLAY_SECONDS_PER_HUNDRED = 2;

/** How far the stadium reaches from its middle on each side, in metres: the outer line and a stride past it. */
const REACH = {
  across: ATHLETICS.kerb + ATHLETICS.lane * ATHLETICS.lanes + 2,
  along:
    ATHLETICS.straight / 2 +
    ATHLETICS.kerb +
    ATHLETICS.lane * ATHLETICS.lanes +
    2,
} as const;

/** The stadium the camera frames, from above. */
const FRAME = {
  x: { max: REACH.along, min: -REACH.along },
  y: { max: 1, min: 0 },
  z: { max: REACH.across, min: -REACH.across },
} as const;

/** The running line of lane 1, every metre of a lap, on the ground: x along the straights, z across them. */
const LANE_ONE = Arr.makeBy(LAP + 1, (metre) => {
  const place = trackPlace(metre);
  return [place.x, -place.y] as const;
});

/** How high over the ground the teaching marks lie, in metres. */
const MARKS = 0.5;

/** How long the direction of running is drawn, in metres. */
const AHEAD = 14;

/** Where the runner starts, at the end of the home straight. */
const START = [LANE_ONE[0][0], MARKS, LANE_ONE[0][1]] as const;

interface RunningTrackDisplacementLabProps {
  description: NonNullable<ReactNode>;
  labels: {
    averageVelocity: ReactNode;
    chooseDistance: string;
    displacement: ReactNode;
    distance: ReactNode;
    time: ReactNode;
    viewLabel: string;
  };
  /** The runner's steady speed, in m/s. */
  speed: number;
  title: NonNullable<ReactNode>;
}

/**
 * A runner on lane 1 of a 400 m athletics track, seen from above. The
 * learner stops the run at 100, 200, 300 or 400 m: the path length grows by
 * the same step each time, while the displacement from the start grows,
 * shrinks, and vanishes after a full lap, and with it the average velocity.
 */
export function RunningTrackDisplacementLab({
  description,
  labels,
  speed,
  title,
}: RunningTrackDisplacementLabProps) {
  const [stop, setStop] = useState<TrackStop>(200);
  const quantity = useQuantity();
  const isStop = Schema.is(TrackStopSchema);
  const displacement = trackDisplacement(stop);
  const time = stop / speed;

  return (
    <VisualCard
      onReset={() => {
        setStop(200);
      }}
    >
      <VisualCardHeader description={description} title={title} />
      <VisualCardToolbar>
        <ToggleGroup
          aria-label={labels.chooseDistance}
          gridColumns="4"
          onValueChange={(value) => {
            const next = Number(value);
            if (isStop(next)) {
              setStop(next);
            }
          }}
          type="single"
          value={String(stop)}
          variant="outline"
        >
          {Arr.map(TrackStopSchema.literals, (option) => (
            <ToggleGroupItem key={option} value={String(option)}>
              <InlineMath math={`${option}\\text{ m}`} />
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
          floor={0}
          frameloop="always"
          ground="grass"
          reach={REACH.along * 1.4}
          setting="field"
        >
          <Suspense fallback={null}>
            <CameraControls
              cameraPosition={[0, REACH.along * 1.7, REACH.along * 1.25]}
              cameraTarget={[0, 0, 0]}
              fov={34}
              framing="content"
              maxPolarAngle={Math.PI / 2 - 0.2}
            />
            <StadiumScene stop={stop} />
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
                <InlineMath math={`s=${quantity(stop, "\\text{ m}", 0)}`} />
              </span>
            }
          />
          <VisualFactTabular
            label={labels.displacement}
            value={
              <span style={{ color: PLOT_COLORS.violet }}>
                <InlineMath
                  math={`|\\Delta\\vec{r}|=${quantity(displacement, "\\text{ m}", 1)}`}
                />
              </span>
            }
          />
          <VisualFactTabular
            label={labels.time}
            value={<InlineMath math={quantity(time, "\\text{ s}", 1)} />}
          />
          <VisualFactTabular
            label={labels.averageVelocity}
            value={
              <InlineMath
                math={quantity(displacement / time, "\\text{ m/s}", 2)}
              />
            }
          />
        </VisualCardFacts>
      </VisualCardFooter>
    </VisualCard>
  );
}

/**
 * The stadium from above with the run so far: the path run along lane 1 in
 * amber, the runner, the direction of running in teal, and the
 * displacement from the start in violet, which grows, shrinks and vanishes
 * as the lap closes.
 */
function StadiumScene({ stop }: { readonly stop: TrackStop }) {
  const { advance, playing } = useTimeline(
    0,
    (stop / 100) * PLAY_SECONDS_PER_HUNDRED
  );
  const run = useRef<{ distance: number }>({ distance: stop });
  const runner = useRef<Group>(null);
  const middle = useRef<Group>(null);
  const here = useRef<[number, number, number]>([...START]);
  const ahead = useRef<[number, number, number]>([...START]);

  useFrame((_, delta) => {
    const distance = (advance(delta) / PLAY_SECONDS_PER_HUNDRED) * 100;
    run.current.distance = Math.min(distance, stop);
    const place = trackPlace(run.current.distance);
    here.current[0] = place.x;
    here.current[2] = -place.y;
    ahead.current[0] = place.x + Math.cos(place.heading) * AHEAD;
    ahead.current[2] = -place.y - Math.sin(place.heading) * AHEAD;
    runner.current?.position.set(place.x, MARKS, -place.y);
    middle.current?.position.set(
      (START[0] + place.x) / 2,
      MARKS,
      (START[2] - place.y) / 2
    );
  });

  return (
    <>
      <SimulationTicker running={playing} />
      <AthleticsTrack />
      <CameraBounds bounds={FRAME}>
        <OverlayTrail
          color={PLOT_COLORS.amber}
          height={MARKS}
          path={LANE_ONE}
          reached={() => run.current.distance}
          width={0.9}
        />
        <OverlayVector
          color={PLOT_COLORS.violet}
          from={START}
          thick={0.55}
          to={() => here.current}
        />
        <OverlayVector
          color={PLOT_COLORS.teal}
          from={() => here.current}
          thick={0.45}
          to={() => ahead.current}
        />
        <group ref={runner}>
          <group rotation={[-Math.PI / 2, 0, 0]}>
            <Dot color={getColor("SLATE", 800)} size={2.6} />
            <Dot color={PLOT_COLORS.pink} size={1.9} />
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
            position={[0, 0, -4]}
          >
            <InlineMath math="\Delta\vec{r}" />
          </ThreeLabel>
        </group>
      </CameraBounds>
    </>
  );
}
