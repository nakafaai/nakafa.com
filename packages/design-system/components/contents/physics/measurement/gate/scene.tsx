import { useFrame, useThree } from "@react-three/fiber";
import {
  BENCH_LABEL,
  BENCH_LABEL_OUTLINE,
} from "@repo/design-system/components/contents/chemistry/label";
import { useFixed } from "@repo/design-system/components/contents/physics/measurement/digits";
import {
  gateReading,
  TROLLEY_SPEED,
} from "@repo/design-system/components/contents/physics/measurement/gate/timing";
import { SimulationTicker } from "@repo/design-system/components/contents/simulation/ticker";
import { useTimeline } from "@repo/design-system/components/contents/simulation/timeline";
import { InlineMath } from "@repo/design-system/components/markdown/math";
import {
  PHOTOGATE_JACK,
  TRACK,
  trackRunDuration,
  trackSnapshot,
} from "@repo/design-system/components/three/apparatus/cart";
import { GuideLine } from "@repo/design-system/components/three/apparatus/guide";
import { Lead } from "@repo/design-system/components/three/apparatus/lead";
import { Photogate } from "@repo/design-system/components/three/apparatus/photogate";
import {
  DynamicsTrack,
  DynamicsTrolley,
} from "@repo/design-system/components/three/apparatus/track";
import { ArrowHelper } from "@repo/design-system/components/three/arrow";
import { CameraControls } from "@repo/design-system/components/three/camera/controls";
import { CameraBounds } from "@repo/design-system/components/three/camera/framing";
import {
  BenchTimer,
  TIMER_POSTS,
} from "@repo/design-system/components/three/instrument/timer";
import { ThreeLabel } from "@repo/design-system/components/three/label";
import {
  useVisualReset,
  useVisualStop,
} from "@repo/design-system/components/visual/card";
import { LABWARE_COLORS } from "@repo/design-system/lib/material/labware";
import { PLOT_COLORS } from "@repo/design-system/lib/plot";
import { useCallback, useLayoutEffect, useMemo, useRef } from "react";

/** Where the first photogate stands along the dynamics track, in metres. */
const FIRST_GATE = 0.25;

/** How far the trolley rolls past the second gate before the run rests, in metres. */
const RUN_OUT = 0.2;

/** Horizontal shift placing the track left so the bench timer stands beside its right end completely clear of Gate 2 and the trolley at every distance. */
const TRACK_LEFT = -1.0;

/** Where the digital millisecond timer sits beside the right end of the track, clear of Gate 2 and the trolley at every distance. */
const TIMER_PLACE = { at: [0.92, 0, -0.14] as const, yaw: -0.18 } as const;

/** World coordinate of one binding post on the rotated bench timer. */
function timerPostWorld(post: readonly [number, number, number]) {
  const cos = Math.cos(TIMER_PLACE.yaw);
  const sin = Math.sin(TIMER_PLACE.yaw);
  return [
    TIMER_PLACE.at[0] + post[0] * cos + post[2] * sin,
    TIMER_PLACE.at[1] + post[1],
    TIMER_PLACE.at[2] - post[0] * sin + post[2] * cos,
  ] as const;
}

const POST_A = timerPostWorld(TIMER_POSTS[0]);
const POST_B = timerPostWorld(TIMER_POSTS[1]);

/** Subject envelope framed by `CameraControls` at every viewport width. */
const FRAME = {
  x: { max: 1.08, min: TRACK_LEFT - 0.02 },
  y: { max: 0.28, min: 0 },
  z: { max: 0.22, min: -0.24 },
} as const;

/**
 * Laboratory dynamics track on an epoxy bench with a wheeled trolley carrying
 * a vertical interrupt card, two clamped U-frame photogates whose red optical
 * beams stop physically on the card when broken, silicone signal leads, and a
 * live four-digit millisecond bench timer.
 *
 * @param distance - Separation between the two light gates, in metres
 */
export function GateScene({ distance }: { readonly distance: number }) {
  const invalidate = useThree((state) => state.invalidate);
  const fixed = useFixed();
  const secondGate = FIRST_GATE + distance;
  const duration = trackRunDuration({
    distance,
    firstGate: FIRST_GATE,
    runOut: RUN_OUT,
    speed: TROLLEY_SPEED,
  });
  const { advance, playing } = useTimeline(0, duration);
  const { time: latchedTime } = gateReading(distance);
  const playingRef = useRef(playing);
  const snapshot = useRef<ReturnType<typeof trackSnapshot> | null>(null);

  useLayoutEffect(() => {
    playingRef.current = playing;
  }, [playing]);

  useLayoutEffect(() => {
    snapshot.current = trackSnapshot({
      distance,
      firstGate: FIRST_GATE,
      runOut: RUN_OUT,
      speed: TROLLEY_SPEED,
      time: playingRef.current ? 0 : duration,
    });
    invalidate();
  }, [distance, duration, invalidate]);

  useVisualStop(() => {
    snapshot.current = trackSnapshot({
      distance,
      firstGate: FIRST_GATE,
      runOut: RUN_OUT,
      speed: TROLLEY_SPEED,
      time: 0,
    });
    invalidate();
  });

  useVisualReset(() => {
    snapshot.current = trackSnapshot({
      distance,
      firstGate: FIRST_GATE,
      runOut: RUN_OUT,
      speed: TROLLEY_SPEED,
      time: playingRef.current ? 0 : duration,
    });
    invalidate();
  });

  useFrame((_, delta) => {
    const now = advance(delta);
    snapshot.current = trackSnapshot({
      distance,
      firstGate: FIRST_GATE,
      runOut: RUN_OUT,
      speed: TROLLEY_SPEED,
      time: now,
    });
  });

  const readCardX = useCallback(
    () => snapshot.current?.cardX ?? FIRST_GATE + distance + RUN_OUT,
    [distance]
  );
  const readElapsed = useCallback(
    () => snapshot.current?.elapsed ?? latchedTime,
    [latchedTime]
  );
  const readRunning = useCallback(() => snapshot.current?.running ?? false, []);

  const firstWorldX = TRACK_LEFT + FIRST_GATE;
  const secondWorldX = TRACK_LEFT + secondGate;
  const midWorldX = (firstWorldX + secondWorldX) / 2;

  const gate1Jack = useMemo(
    () =>
      [
        firstWorldX + PHOTOGATE_JACK[0],
        PHOTOGATE_JACK[1],
        PHOTOGATE_JACK[2],
      ] as const,
    [firstWorldX]
  );
  const gate2Jack = useMemo(
    () =>
      [
        secondWorldX + PHOTOGATE_JACK[0],
        PHOTOGATE_JACK[1],
        PHOTOGATE_JACK[2],
      ] as const,
    [secondWorldX]
  );
  const firstTick = useMemo(
    () =>
      [
        [firstWorldX, 0.012, 0.07],
        [firstWorldX, 0.012, 0.16],
      ] as const,
    [firstWorldX]
  );
  const secondTick = useMemo(
    () =>
      [
        [secondWorldX, 0.012, 0.07],
        [secondWorldX, 0.012, 0.16],
      ] as const,
    [secondWorldX]
  );

  return (
    <group>
      <SimulationTicker running={playing} />
      <CameraControls
        cameraPosition={[0.02, 0.44, 1.46]}
        cameraTarget={[0.02, 0.11, -0.04]}
        fov={30}
        framing="content"
        maxPolarAngle={Math.PI * 0.49}
      />
      <CameraBounds bounds={FRAME}>
        <group position={[TRACK_LEFT, 0, 0]}>
          <DynamicsTrack length={TRACK.length} />
          <DynamicsTrolley cardX={readCardX} />
          <Photogate at={FIRST_GATE} cardX={readCardX} />
          <Photogate at={secondGate} cardX={readCardX} />
        </group>
        <group position={TIMER_PLACE.at} rotation={[0, TIMER_PLACE.yaw, 0]}>
          <BenchTimer running={readRunning} seconds={readElapsed} />
        </group>
        <Lead
          color={LABWARE_COLORS.leadRed}
          ends={["plug", "plug"]}
          from={gate1Jack}
          lift={0.055}
          to={POST_A}
        />
        <Lead
          color={LABWARE_COLORS.leadBlack}
          ends={["plug", "plug"]}
          from={gate2Jack}
          lift={0.042}
          to={POST_B}
        />
        <GuideLine
          color={PLOT_COLORS.fuchsia}
          lineWidth={2}
          points={firstTick}
        />
        <GuideLine
          color={PLOT_COLORS.fuchsia}
          lineWidth={2}
          points={secondTick}
        />
        <ArrowHelper
          arrowSize={0.048}
          color={PLOT_COLORS.fuchsia}
          from={[midWorldX, 0.012, 0.14]}
          lineWidth={2.5}
          to={[firstWorldX, 0.012, 0.14]}
        />
        <ArrowHelper
          arrowSize={0.048}
          color={PLOT_COLORS.fuchsia}
          from={[midWorldX, 0.012, 0.14]}
          lineWidth={2.5}
          to={[secondWorldX, 0.012, 0.14]}
        />
        <ThreeLabel
          anchorY="top"
          color={LABWARE_COLORS.card}
          {...BENCH_LABEL}
          outlineColor={LABWARE_COLORS.bezel}
          outlineWidth={BENCH_LABEL_OUTLINE}
          position={[midWorldX, 0.012, 0.19]}
        >
          <InlineMath math={`d=${fixed(distance, "\\text{ m}", 2)}`} />
        </ThreeLabel>
      </CameraBounds>
    </group>
  );
}
