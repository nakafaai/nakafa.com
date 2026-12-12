import { useFrame } from "@react-three/fiber";
import { SportsBall } from "@repo/design-system/components/contents/physics/kinematics/ball";
import type { StrobeShot } from "@repo/design-system/components/contents/physics/kinematics/strobe/flash";
import {
  STROBE_SHOTS,
  strobeBalls,
  strobeFacts,
  strobeFlashes,
} from "@repo/design-system/components/contents/physics/kinematics/strobe/flash";
import { useQuantity } from "@repo/design-system/components/contents/simulation/quantity";
import { SimulationTicker } from "@repo/design-system/components/contents/simulation/ticker";
import { useTimeline } from "@repo/design-system/components/contents/simulation/timeline";
import { InlineMath } from "@repo/design-system/components/markdown/math";
import { GridBoard } from "@repo/design-system/components/three/apparatus/board";
import { Launcher } from "@repo/design-system/components/three/apparatus/launcher";
import { MagnetStand } from "@repo/design-system/components/three/apparatus/target";
import { CameraControls } from "@repo/design-system/components/three/camera/controls";
import { CameraBounds } from "@repo/design-system/components/three/camera/framing";
import { Turn } from "@repo/design-system/components/three/form/part";
import { Matter } from "@repo/design-system/components/three/matter/material";
import { OverlayVector } from "@repo/design-system/components/three/overlay/vector";
import { threeSceneFrameVariants } from "@repo/design-system/components/three/scene";
import { ScienceStage } from "@repo/design-system/components/three/stage";
import {
  VisualCard,
  VisualCardBody,
  VisualCardFacts,
  VisualCardFooter,
  VisualCardHeader,
} from "@repo/design-system/components/visual/card";
import { VisualFactTabular } from "@repo/design-system/components/visual/fact";
import { VisualCardSceneActions } from "@repo/design-system/components/visual/scene";
import { PLOT_COLORS } from "@repo/design-system/lib/plot";
import { Array as Arr, Match } from "effect";
import type { ReactNode } from "react";
import { Suspense, useMemo, useRef } from "react";
import type { Group } from "three";

/** Each shot slowed to about 2.5 wall seconds, so every flash can be followed. */
const PLAY_RATE = {
  components: 0.65,
  drop: 0.25,
  launch: 0.2,
  toss: 0.4,
} as const satisfies Record<StrobeShot, number>;

/** The radius of a ball in the photograph, in metres: a steel ball of 7 to 8 cm, or a football (22 cm, FIFA size 5) for the kick. */
const BALL_RADIUS = {
  components: 0.11,
  drop: 0.04,
  launch: 0.035,
  toss: 0.04,
} as const satisfies Record<StrobeShot, number>;

/** The side of one square of the board's grid: 10 cm, or 1 m for the kick across a hall. */
const GRID_STEP = {
  components: 1,
  drop: 0.1,
  launch: 0.1,
  toss: 0.1,
} as const satisfies Record<StrobeShot, number>;

/** How far below the zero of the photograph the floor lies: the tossing launcher stands 1 m tall. */
const FLOOR_DROP = {
  components: 0,
  drop: 0,
  launch: 0,
  toss: 1,
} as const satisfies Record<StrobeShot, number>;

/** How far in front of the board each ball flies, in metres: the second ball of the launch flies further out, beside its twin. */
const DEPTHS = [0.16, 0.42] as const;

/** A steel ball one metre in radius, as an outline turned about its vertical axis. */
const SPHERE = Arr.makeBy(25, (index) => {
  const angle = -Math.PI / 2 + (index / 24) * Math.PI;
  return [Math.cos(angle), Math.sin(angle) + 1] as const;
});

/** How much room the frame keeps over the photograph, in metres: the electromagnet that holds a dropped ball. */
const HEADROOM = 0.12;

/** The foot of a vector, on the ball it describes. */
const ORIGIN = [0, 0, 0] as const;

/** How long a velocity component is drawn, in metres per m/s. */
const ARROW_SCALE = 0.12;

/** How wide the board is at least, in heights of the photograph, so it fills a wide frame behind a tall photograph. */
const BOARD_SHAPE = 1.7;

/** How far the camera stands from the board, in widths of the photograph: far, so the grid and the balls line up. */
const DISTANCE = 3.2;

interface StrobePhotoMotionLabProps {
  description: NonNullable<ReactNode>;
  labels: {
    airTime: ReactNode;
    height: ReactNode;
    interval: ReactNode;
    /** The result this photograph is about: landing speed, top height, reach, or range. */
    outcome: ReactNode;
    viewLabel: string;
  };
  /** The photograph to develop. */
  shot: StrobeShot;
  title: NonNullable<ReactNode>;
}

/**
 * A strobe photograph built up flash by flash in a dark room: a ball
 * dropped, tossed up, rolled off a table beside a dropped twin, or kicked,
 * shot at equal time intervals against a 10 cm grid. Even sideways gaps
 * show constant horizontal velocity; downward gaps that grow by the same
 * step show the constant pull of gravity.
 */
export function StrobePhotoMotionLab({
  description,
  labels,
  shot,
  title,
}: StrobePhotoMotionLabProps) {
  const quantity = useQuantity();
  const facts = strobeFacts(shot);
  const { frame } = STROBE_SHOTS[shot];
  const middle = {
    x: (frame.left + frame.right) / 2,
    y: (frame.bottom + frame.top) / 2,
  };
  const outcomeUnit = Match.value(shot).pipe(
    Match.when("drop", () => "\\text{ m/s}"),
    Match.orElse(() => "\\text{ m}")
  );

  return (
    <VisualCard>
      <VisualCardHeader description={description} title={title} />
      <VisualCardBody
        aria-label={labels.viewLabel}
        className={threeSceneFrameVariants()}
        render={<section />}
      >
        <ScienceStage
          floor={-FLOOR_DROP[shot]}
          frameloop="always"
          ground="concrete"
          reach={frame.right - frame.left + 1}
          setting="dark"
        >
          <Suspense fallback={null}>
            <CameraControls
              cameraPosition={[
                middle.x,
                middle.y,
                (frame.right - frame.left) * DISTANCE,
              ]}
              cameraTarget={[middle.x, middle.y, 0]}
              fov={22}
              framing="content"
              maxPolarAngle={Math.PI / 2 - 0.02}
              resetKey={shot}
            />
            <PhotoScene shot={shot} />
          </Suspense>
        </ScienceStage>
      </VisualCardBody>
      <VisualCardSceneActions />
      <VisualCardFooter>
        <VisualCardFacts>
          <VisualFactTabular
            label={labels.interval}
            value={
              <InlineMath
                math={quantity(STROBE_SHOTS[shot].interval, "\\text{ s}", 2)}
              />
            }
          />
          <VisualFactTabular
            label={labels.height}
            value={
              <InlineMath math={quantity(facts.height, "\\text{ m}", 2)} />
            }
          />
          <VisualFactTabular
            label={labels.airTime}
            value={
              <InlineMath math={quantity(facts.airTime, "\\text{ s}", 2)} />
            }
          />
          <VisualFactTabular
            label={labels.outcome}
            value={
              <InlineMath math={quantity(facts.outcome, outcomeUnit, 2)} />
            }
          />
        </VisualCardFacts>
      </VisualCardFooter>
    </VisualCard>
  );
}

/**
 * The darkened room of the photograph: the gridded board, the rig that lets
 * the ball go (an electromagnet for a drop, a spring launcher pointing up
 * for a toss, both side by side for the launch, nothing for a ball kicked
 * off the floor), and an image of the ball at every flash so far, as film
 * keeps them with the shutter open. The kick also shows the two components
 * of its velocity at every flash.
 */
function PhotoScene({ shot }: { readonly shot: StrobeShot }) {
  const { duration, frame } = STROBE_SHOTS[shot];
  const { advance, playing } = useTimeline(0, duration / PLAY_RATE[shot]);
  const flashes = useMemo(() => strobeFlashes(shot), [shot]);
  const images = useRef<(Group | null)[]>([]);
  const radius = BALL_RADIUS[shot];
  const step = GRID_STEP[shot];
  const span = Math.max(
    frame.right - frame.left,
    (frame.top - frame.bottom) * BOARD_SHAPE
  );
  const centre = (frame.left + frame.right) / 2;
  const photo = Math.floor(frame.left / step + 1e-6) * step;
  const grid = {
    left: Math.min(photo, Math.floor((centre - span / 2) / step) * step),
    right: Math.max(
      Math.ceil(frame.right / step - 1e-6) * step,
      Math.ceil((centre + span / 2) / step) * step
    ),
    top: Math.ceil(frame.top / step - 1e-6) * step,
  };
  const bounds = {
    x: { max: frame.right, min: frame.left },
    y: { max: frame.top + HEADROOM, min: frame.bottom },
    z: { max: DEPTHS[0], min: 0 },
  };

  useFrame((_, delta) => {
    const now = advance(delta) * PLAY_RATE[shot];
    Arr.forEach(flashes, (flash, index) => {
      const image = images.current[index];
      if (image) {
        image.visible = flash <= now + 1e-9;
      }
    });
  });

  return (
    <>
      <SimulationTicker running={playing} />
      <CameraBounds exclude>
        <group position={[grid.left, 0, 0]}>
          <GridBoard
            floor={FLOOR_DROP[shot]}
            step={step}
            stick={Math.round((photo - grid.left) / step)}
            tall={grid.top}
            wide={grid.right - grid.left}
          />
        </group>
        <Rig radius={radius} shot={shot} />
      </CameraBounds>
      <CameraBounds bounds={bounds}>
        {Arr.map(flashes, (flash, index) => (
          <group
            key={flash}
            ref={(group) => {
              images.current[index] = group;
            }}
          >
            <Flash radius={radius} shot={shot} time={flash} />
          </group>
        ))}
      </CameraBounds>
    </>
  );
}

/**
 * What holds the ball before the first flash and lets it go: the
 * electromagnet of a drop, the upright spring launcher of a toss, and for
 * the launch the electromagnet with a level launcher beside it, so both
 * balls leave the same height at the same moment.
 */
function Rig({
  radius,
  shot,
}: {
  readonly radius: number;
  readonly shot: StrobeShot;
}) {
  const [first] = STROBE_SHOTS[shot].balls;
  return Match.value(shot).pipe(
    Match.when("drop", () => (
      <group position={[0, first.y + 2 * radius, DEPTHS[0]]}>
        <MagnetStand drop={first.y + 2 * radius} />
      </group>
    )),
    Match.when("toss", () => (
      <group position={[0, radius, DEPTHS[0]]}>
        <Launcher aim={Math.PI / 2} drop={radius + FLOOR_DROP.toss} />
      </group>
    )),
    Match.when("launch", () => (
      <>
        <group
          position={[0, first.y + 2 * radius, DEPTHS[0]]}
          rotation={[0, Math.PI, 0]}
        >
          <MagnetStand drop={first.y + 2 * radius} />
        </group>
        <group position={[0, first.y + radius, DEPTHS[1]]}>
          <Launcher aim={0} drop={first.y + radius} />
        </group>
      </>
    )),
    Match.orElse(() => null)
  );
}

/**
 * The images of one flash: every ball of the shot where it was then, and
 * for the kick the two components of its velocity in the colours the
 * lesson gives them.
 */
function Flash({
  radius,
  shot,
  time,
}: {
  readonly radius: number;
  readonly shot: StrobeShot;
  readonly time: number;
}) {
  const balls = strobeBalls(shot, time);
  return (
    <>
      {Arr.map(balls, (ball, which) => (
        <group
          key={ball.vx}
          position={[ball.x, ball.y, DEPTHS[which] ?? DEPTHS[0]]}
        >
          {shot === "components" ? (
            <group position={[0, radius, 0]}>
              <SportsBall color={PLOT_COLORS.orange} radius={radius} />
            </group>
          ) : (
            <mesh castShadow receiveShadow scale={radius}>
              <Turn profile={SPHERE} />
              <Matter finish="polished" of="steel" />
            </mesh>
          )}
          {shot === "components" ? (
            <group position={[0, radius, 0]}>
              <OverlayVector
                color={PLOT_COLORS.teal}
                from={ORIGIN}
                thick={0.03}
                to={[ball.vx * ARROW_SCALE, 0, 0]}
              />
              <OverlayVector
                color={PLOT_COLORS.violet}
                from={ORIGIN}
                thick={0.03}
                to={[0, ball.vy * ARROW_SCALE, 0]}
              />
            </group>
          ) : null}
        </group>
      ))}
    </>
  );
}
