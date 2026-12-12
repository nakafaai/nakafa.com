import { useFrame, useThree } from "@react-three/fiber";
import { StripChart } from "@repo/design-system/components/contents/physics/kinematics/ticker/strips";
import type { TapeMotion } from "@repo/design-system/components/contents/physics/kinematics/ticker/tape";
import {
  dotDistance,
  LONGEST_STRIP,
  STRIP_SECONDS,
  stripAcceleration,
  TAPE_MOTIONS,
  TapeMotionSchema,
  TICKS_PER_SECOND,
  tapeDots,
  tapePosition,
  tapeStrips,
  tapeTicks,
} from "@repo/design-system/components/contents/physics/kinematics/ticker/tape";
import { useQuantity } from "@repo/design-system/components/contents/simulation/quantity";
import { SimulationTicker } from "@repo/design-system/components/contents/simulation/ticker";
import { useTimeline } from "@repo/design-system/components/contents/simulation/timeline";
import { InlineMath } from "@repo/design-system/components/markdown/math";
import { TROLLEY } from "@repo/design-system/components/three/apparatus/cart";
import {
  TickerTape,
  TickerTimer,
} from "@repo/design-system/components/three/apparatus/ticker";
import {
  DynamicsTrack,
  DynamicsTrolley,
} from "@repo/design-system/components/three/apparatus/track";
import { CameraControls } from "@repo/design-system/components/three/camera/controls";
import { CameraBounds } from "@repo/design-system/components/three/camera/framing";
import {
  isNarrowThreeScene,
  threeSceneFrameVariants,
} from "@repo/design-system/components/three/scene";
import { ScienceStage } from "@repo/design-system/components/three/stage";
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
import { Array as Arr, Option, Schema } from "effect";
import type { ReactNode } from "react";
import { Suspense, useRef, useState } from "react";

/** How much slower than real time the run plays: 0.8 s of motion over 3.2 s. */
const PLAY_RATE = 0.25;

/** How long the track is, in metres: the timer, the gap, the trolley and its whole run fit on it. */
const TRACK_LENGTH = 0.92;

/** Where the timer's striker stands along the track, in metres from its left end. */
const STRIKER = 0.12;

/** How far behind the striker the trolley's tail starts, in metres: the tape between them is blank. */
const GAP = 0.05;

/** How much of the trolley stands behind its middle, which is the point it is placed by. */
const TAIL = TROLLEY.bodyLength / 2;

/** How the trolley tows the tape: from the middle of its tail, at the height the tape runs through the timer. */
const RUN =
  TAPE_MOTIONS.uniform.initialVelocity * TAPE_MOTIONS.uniform.duration;

/** The bench the camera frames: the timer, the whole run of the trolley and the track under them, in metres. */
const FRAME = {
  x: { max: STRIKER + GAP + RUN + 2 * TAIL + 0.03, min: STRIKER - 0.09 },
  y: { max: 0.11, min: 0 },
  z: { max: 0.07, min: -0.07 },
} as const;

/** The frame shape, width over height, below which the camera moves round behind the timer. */
const NARROW = 1.2;

/** How high the track's deck stands above the bench, where the timer and the trolley stand. */
const DECK = 0.048;

interface TickerTapeMotionLabProps {
  description: NonNullable<ReactNode>;
  labels: {
    acceleration: ReactNode;
    chooseMotion: string;
    firstStrip: ReactNode;
    interval: ReactNode;
    lastStrip: ReactNode;
    motions: Record<TapeMotion, ReactNode>;
    viewLabel: string;
  };
  /** The motion the trolley makes first. */
  motion?: TapeMotion;
  title: NonNullable<ReactNode>;
}

/**
 * A ticker timer on a lab bench: a trolley pulls paper tape through a timer
 * that prints a dot every 0.02 s, and the tape is cut into 0.1 s strips that
 * stand side by side as a velocity-time chart. Equal strips mean constant
 * velocity; strips that grow or shrink by the same step mean constant
 * acceleration.
 */
export function TickerTapeMotionLab({
  description,
  labels,
  motion: initialMotion = "speeding",
  title,
}: TickerTapeMotionLabProps) {
  const [motion, setMotion] = useState<TapeMotion>(initialMotion);
  const measure = useQuantity();
  const strips = tapeStrips(motion);
  const isMotion = Schema.is(TapeMotionSchema);

  return (
    <VisualCard
      onReset={() => {
        setMotion(initialMotion);
      }}
    >
      <VisualCardHeader description={description} title={title} />
      <VisualCardToolbar>
        <ToggleGroup
          aria-label={labels.chooseMotion}
          gridColumns="3"
          onValueChange={(value) => {
            if (isMotion(value)) {
              setMotion(value);
            }
          }}
          type="single"
          value={motion}
          variant="outline"
        >
          {Arr.map(TapeMotionSchema.literals, (option) => (
            <ToggleGroupItem key={option} value={option}>
              {labels.motions[option]}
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
          ground="epoxy"
          reach={1.1}
          setting="lab"
        >
          <Suspense fallback={null}>
            <BenchCamera motion={motion} />
            <BenchScene motion={motion} />
          </Suspense>
        </ScienceStage>
      </VisualCardBody>
      <VisualCardSceneActions />
      <VisualCardFooter>
        <StripChart
          seconds={STRIP_SECONDS}
          strips={Arr.map(strips, (strip) => strip * 100)}
          tallest={LONGEST_STRIP * 100}
        />
        <VisualCardFacts>
          <VisualFactTabular
            label={labels.interval}
            value={
              <InlineMath
                math={measure(1 / TICKS_PER_SECOND, "\\text{ s}", 2)}
              />
            }
          />
          <VisualFactTabular
            label={labels.firstStrip}
            value={
              <InlineMath
                math={measure(
                  Option.getOrElse(Arr.head(strips), () => 0) * 100,
                  "\\text{ cm}",
                  1
                )}
              />
            }
          />
          <VisualFactTabular
            label={labels.lastStrip}
            value={
              <InlineMath
                math={measure(
                  Option.getOrElse(Arr.last(strips), () => 0) * 100,
                  "\\text{ cm}",
                  1
                )}
              />
            }
          />
          <VisualFactTabular
            label={labels.acceleration}
            value={
              <InlineMath
                math={measure(stripAcceleration(strips), "\\text{ m/s}^2", 1)}
              />
            }
          />
        </VisualCardFacts>
      </VisualCardFooter>
    </VisualCard>
  );
}

/**
 * The bench: the dynamics track with the ticker timer standing at its left
 * end, the trolley on it, and the paper tape the trolley pulls through the
 * timer, which prints a dot on it every fiftieth of a second. The tape
 * carries every dot along with the trolley, so their spacing is the
 * distance moved in each tick: even for a steady trolley, growing for one
 * speeding up, shrinking for one slowing down.
 */
function BenchScene({ motion }: { readonly motion: TapeMotion }) {
  const { duration } = TAPE_MOTIONS[motion];
  const { advance, playing } = useTimeline(0, duration / PLAY_RATE);
  const run = useRef<{ time: number }>({ time: duration });
  const ticks = tapeTicks(motion).length;

  useFrame((_, delta) => {
    run.current.time = advance(delta) * PLAY_RATE;
  });

  return (
    <>
      <SimulationTicker running={playing} />
      <CameraBounds bounds={FRAME}>
        <DynamicsTrack length={TRACK_LENGTH} />
        <group position={[STRIKER, DECK, 0]}>
          <TickerTimer
            beat={() =>
              playing && run.current.time < duration
                ? Math.sin(run.current.time * TICKS_PER_SECOND * 2 * Math.PI)
                : 0
            }
          />
          <TickerTape
            count={ticks}
            dotAt={(index) => dotDistance(motion, index, run.current.time)}
            dots={() => tapeDots(motion, run.current.time)}
            length={() => GAP + tapePosition(motion, run.current.time)}
          />
        </group>
        <DynamicsTrolley
          card={false}
          cardX={() =>
            STRIKER + GAP + TAIL + tapePosition(motion, run.current.time)
          }
        />
      </CameraBounds>
    </>
  );
}

/**
 * The camera over the bench: from beside the timer, three quarters along
 * the track on a wide card, and further round behind the timer on a narrow
 * one, so the long track runs corner to corner across either frame.
 */
function BenchCamera({ motion }: { readonly motion: TapeMotion }) {
  const size = useThree((state) => state.size);
  const narrow = isNarrowThreeScene(size, NARROW);
  return (
    <CameraControls
      cameraPosition={
        narrow ? [STRIKER - 0.36, 0.34, 0.22] : [STRIKER - 0.42, 0.36, 0.48]
      }
      cameraTarget={[FRAME.x.max * 0.52, 0.03, 0]}
      fov={30}
      framing="content"
      maxPolarAngle={Math.PI / 2 - 0.08}
      resetKey={motion}
    />
  );
}
