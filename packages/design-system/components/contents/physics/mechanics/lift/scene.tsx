import { useFrame } from "@react-three/fiber";
import { useSimulationClock } from "@repo/design-system/components/contents/simulation/clock";
import { InlineMath } from "@repo/design-system/components/markdown/math";
import {
  Force,
  Letter,
} from "@repo/design-system/components/three/apparatus/force";
import {
  SCALES_TOP,
  Scales,
} from "@repo/design-system/components/three/apparatus/scales";
import { CameraControls } from "@repo/design-system/components/three/camera/controls";
import { CameraBounds } from "@repo/design-system/components/three/camera/framing";
import { Shaft } from "@repo/design-system/components/three/habitat/shaft";
import { Standing } from "@repo/design-system/components/three/person/stand";
import {
  CABIN,
  Cabin,
} from "@repo/design-system/components/three/vehicle/cabin";
import { PLOT_COLORS } from "@repo/design-system/lib/plot";

/** Wall seconds one run of the lift lasts before it starts again. */
const RUN_SECONDS = 2;

/** The slowest the lift moves during a run, in metres per second, so it never stops in the shaft. */
const CREEP = 0.5;

/** How long the larger of the two forces is drawn, in metres, and every force to that scale. */
const FORCE_LENGTH = 0.85;

/** How far either side of the student the forces stand, in metres, clear of the arms. */
const FORCE_SIDE = 0.36;

/** How high the student's middle stands above the scales, in metres: where the weight acts. */
const MIDDLE = 0.95;

/** Where the motion and acceleration arrows stand, how long they are and how high they start, in metres. */
const MOTION = { length: 0.5, side: 0.58, start: 1.45 } as const;

/** How far in front of the student the arrows stand, in metres, so the body never hides them. */
const FRONT = 0.24;

/** The arrows of the teaching layer are drawn twice the size of a bench rig's, to read against a person. */
const ARROW_SCALE = 2;

/** How tall the letters of the teaching layer are, in metres. */
const LETTER = 0.16;

/** Where the camera looks from: a little right of and above the car's open front, its distance fitted to the frame. */
const VIEW = [0.12, 0.1, 1] as const;

/** A point of the teaching layer, given in metres and drawn in its scaled group. */
function arrowAt(x: number, y: number) {
  return [x / ARROW_SCALE, y / ARROW_SCALE, FRONT / ARROW_SCALE] as const;
}

/**
 * How far the lift has risen `time` seconds into a run, in metres: it never
 * stops, its speed changes at `size` metres per second squared, and it
 * speeds up or slows down as `faster` says.
 */
function travelAt({
  faster,
  movingUp,
  size,
  time,
}: {
  readonly faster: boolean;
  readonly movingUp: boolean;
  readonly size: number;
  readonly time: number;
}) {
  const gained = faster
    ? (size * time * time) / 2
    : size * (RUN_SECONDS * time - (time * time) / 2);
  return (movingUp ? 1 : -1) * (CREEP * time + gained);
}

/**
 * A student standing on bathroom scales in a passenger lift, cut away at the
 * front, running up or down its shaft. The shaft slides past at the lift's
 * real speed, which changes at the acceleration the item gives. The normal
 * force `R` from the scales and the weight `W` are drawn to one scale beside
 * the student, the scales' reading below them, and the directions of the
 * motion `v` and of the acceleration `a` beside the car's walls, so a reading
 * above the weight goes with an upward acceleration whichever way the lift
 * moves.
 */
export function LiftScene({
  accelerationUp,
  movingUp,
  normal,
  reading,
  size,
  weight,
}: {
  /** Whether the acceleration points up. */
  readonly accelerationUp: boolean;
  /** Whether the lift moves up. */
  readonly movingUp: boolean;
  /** The normal force from the scales, in newtons. */
  readonly normal: number;
  /** The scales' reading in newtons, as KaTeX in the reader's locale. */
  readonly reading: string;
  /** The size of the lift's acceleration, in metres per second squared. */
  readonly size: number;
  /** The student's weight, in newtons. */
  readonly weight: number;
}) {
  const clock = useSimulationClock(0);
  const scale = FORCE_LENGTH / Math.max(normal, weight);
  const faster = movingUp === accelerationUp;
  const motion = movingUp ? 1 : -1;
  const acceleration = accelerationUp ? 1 : -1;
  useFrame((_, delta) => {
    clock.advance(delta);
  });
  const travel = () =>
    travelAt({
      faster,
      movingUp,
      size,
      time: clock.time.current % RUN_SECONDS,
    });

  return (
    <group>
      <CameraControls
        cameraPosition={[
          VIEW[0] * 6,
          CABIN.tall / 2 + VIEW[1] * 6,
          VIEW[2] * 6,
        ]}
        cameraTarget={[0, CABIN.tall / 2, 0]}
        fov={30}
        framing="content"
      />
      <CameraBounds exclude>
        <Shaft travel={travel} />
      </CameraBounds>
      <CameraBounds
        bounds={{
          x: { max: CABIN.wide / 2 + 0.1, min: -CABIN.wide / 2 - 0.1 },
          y: { max: CABIN.tall + 0.1, min: -0.45 },
          z: { max: CABIN.deep / 2, min: -CABIN.deep / 2 },
        }}
      >
        <Cabin />
        <Scales />
        <group position={[0, SCALES_TOP, -0.04]} rotation={[0, -Math.PI / 2, 0]}>
          <Standing />
        </group>
        <group scale={ARROW_SCALE}>
          <Force
            color={PLOT_COLORS.teal}
            from={arrowAt(FORCE_SIDE, SCALES_TOP)}
            size={LETTER / ARROW_SCALE}
            to={arrowAt(FORCE_SIDE, SCALES_TOP + normal * scale)}
          >
            <InlineMath math="R" />
          </Force>
          <Force
            color={PLOT_COLORS.pink}
            from={arrowAt(-FORCE_SIDE, SCALES_TOP + MIDDLE)}
            size={LETTER / ARROW_SCALE}
            to={arrowAt(-FORCE_SIDE, SCALES_TOP + MIDDLE - weight * scale)}
          >
            <InlineMath math="W" />
          </Force>
          <Force
            color={PLOT_COLORS.slate}
            from={arrowAt(MOTION.side, MOTION.start)}
            size={LETTER / ARROW_SCALE}
            to={arrowAt(MOTION.side, MOTION.start + motion * MOTION.length)}
          >
            <InlineMath math="v" />
          </Force>
          <Force
            color={PLOT_COLORS.amber}
            from={arrowAt(-MOTION.side, MOTION.start)}
            size={LETTER / ARROW_SCALE}
            to={arrowAt(
              -MOTION.side,
              MOTION.start + acceleration * MOTION.length
            )}
          >
            <InlineMath math="a" />
          </Force>
        </group>
        <Letter
          color={PLOT_COLORS.teal}
          position={[0, -0.2, CABIN.deep / 2]}
          size={LETTER}
        >
          <InlineMath math={`${reading}\\text{ N}`} />
        </Letter>
      </CameraBounds>
    </group>
  );
}
