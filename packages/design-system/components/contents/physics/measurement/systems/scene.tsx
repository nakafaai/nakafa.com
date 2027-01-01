import { useFrame, useThree } from "@react-three/fiber";
import {
  BALL_DIAMETER,
  BALL_MASS,
  DIAL_SCALES,
  UnitSystemSchema,
} from "@repo/design-system/components/contents/physics/measurement/systems/ball";
import { BowlingBall } from "@repo/design-system/components/three/apparatus/bowling";
import { BOWLING_RADIUS } from "@repo/design-system/components/three/apparatus/grip";
import { GuideLine } from "@repo/design-system/components/three/apparatus/guide";
import { Inset } from "@repo/design-system/components/three/apparatus/inset";
import { CameraControls } from "@repo/design-system/components/three/camera/controls";
import { CameraBounds } from "@repo/design-system/components/three/camera/framing";
import {
  PLATFORM_TOP,
  PlatformScale,
} from "@repo/design-system/components/three/instrument/platform";
import { MILLIMETRE } from "@repo/design-system/components/three/instrument/scale";
import { HeightSquare } from "@repo/design-system/components/three/instrument/square";
import { SetSquare } from "@repo/design-system/components/three/instrument/triangle";
import { isNarrowThreeScene } from "@repo/design-system/components/three/scene";
import {
  useVisualScene,
  useVisualStop,
} from "@repo/design-system/components/visual/card";
import { getColor } from "@repo/design-system/lib/color";
import { PLOT_COLORS } from "@repo/design-system/lib/plot";
import { Array as Arr, Option } from "effect";
import { useEffect, useRef } from "react";

/** A unit system the instruments are marked in. */
type System = typeof UnitSystemSchema.Type;

/** Seconds each system holds while the card plays through them. */
const SYSTEM_HOLD = 2.4;

/** Where the ball rests on the platform, left of its middle, in scene units. */
const BALL_X = -0.56;

/** How far the rule stands clear of the ball's side, in scene units. */
const CLEAR = 0.02;

/** The rule: how high its graduations run, and how wide its blade is, in millimetres. */
const RULE = { length: 300, wide: 24 } as const;

/** How long each leg of the set square is, in millimetres. */
const SQUARE = 140;

/** Where the left edge of the rule stands, in scene units. */
const RULE_X = BALL_X + BOWLING_RADIUS + CLEAR;

/** How high the top of the ball stands over the bench, in scene units. */
const BALL_TOP = PLATFORM_TOP + BALL_DIAMETER * 1000 * MILLIMETRE;

/**
 * The magnifier on the rule at the top of the ball: where it stands, how
 * tall it is, and how much it shows, in scene units. A narrow frame shows
 * less, so its numerals stay legible on a phone.
 */
const LOUPE = {
  at: [2.5, 3.3, 0.3] as const,
  narrow: 0.36,
  size: 2.1,
  span: 0.56,
};

/** The pink line that carries the top of the ball across both edges of the rule. */
function TopLine() {
  return (
    <GuideLine
      color={PLOT_COLORS.pink}
      lineWidth={3}
      points={[
        [BALL_X, BALL_TOP, 0.04],
        [RULE_X + (RULE.wide + 6) * MILLIMETRE, BALL_TOP, 0.04],
      ]}
    />
  );
}

/** The rule with its set square and the top of the ball, where they stand on the platform. */
function Reading() {
  return (
    <>
      <group position={[BALL_X, PLATFORM_TOP, 0]}>
        <BowlingBall />
      </group>
      <group position={[RULE_X, PLATFORM_TOP, 0]}>
        <HeightSquare inches length={RULE.length} />
      </group>
      <group position={[RULE_X, BALL_TOP, 0.002]}>
        <SetSquare size={SQUARE} />
      </group>
      <TopLine />
    </>
  );
}

/**
 * A 16 lb bowling ball on a spring platform scale, with an engineer's rule
 * standing on the platform beside it, millimetres up its left edge and
 * inches up its right, and a clear set square resting on the top of the
 * ball against the rule. A pink line carries the top of the ball across
 * both edges, and a magnifier beside the rule shows the two readings there:
 * 216 millimetres and 8.5 inches. The dial is printed in the units of the
 * chosen system, and its needle points at one place in all three, as the
 * ball does not change. While the card plays, the systems follow one
 * another.
 *
 * @param system - The unit system the dial is printed in
 * @param onSystem - Moves to the next system while the card plays
 */
export function SystemsScene({
  onSystem,
  system,
}: {
  readonly onSystem: (next: System) => void;
  readonly system: System;
}) {
  const dial = DIAL_SCALES[system];
  const invalidate = useThree((state) => state.invalidate);
  const narrow = isNarrowThreeScene(
    useThree((state) => state.size),
    1.2
  );
  const playing = useVisualScene((card) => card.playing, false);
  const held = useRef(0);
  const previous = useRef(system);

  useEffect(() => {
    if (previous.current !== system) {
      previous.current = system;
      held.current = 0;
      invalidate();
    }
  }, [invalidate, system]);

  useVisualStop(() => {
    held.current = 0;
    invalidate();
  });

  useFrame((_, delta) => {
    if (!playing) {
      return;
    }
    held.current += Math.min(delta, 0.1);
    if (held.current >= SYSTEM_HOLD) {
      held.current = 0;
      const order = UnitSystemSchema.literals;
      const at = Option.getOrElse(
        Arr.findFirstIndex(order, (item) => item === system),
        () => 0
      );
      onSystem(order[(at + 1) % order.length] ?? system);
    }
  });

  return (
    <group>
      <CameraControls
        cameraPosition={[1.2, 4.4, 9.4]}
        cameraTarget={[-0.1, 2.5, 0]}
        fov={32}
        framing="content"
        maxPolarAngle={Math.PI * 0.49}
      />
      <CameraBounds
        bounds={{
          x: {
            max: LOUPE.at[0] + LOUPE.size / 2 + 0.1,
            min: BALL_X - BOWLING_RADIUS - 0.05,
          },
          y: { max: BALL_TOP + SQUARE * MILLIMETRE, min: 0 },
          z: { max: 1.4, min: -1.35 },
        }}
      >
        <PlatformScale load={BALL_MASS / dial.unitMass} scale={dial.scale} />
        <Reading />
        <GuideLine
          color={getColor("SLATE", 400)}
          dashed
          dashSize={0.06}
          gapSize={0.05}
          lineWidth={1.5}
          points={[
            [RULE_X + (RULE.wide + 10) * MILLIMETRE, BALL_TOP, 0.04],
            [LOUPE.at[0] - LOUPE.size / 2 - 0.08, LOUPE.at[1], LOUPE.at[2]],
          ]}
        />
        <Inset
          at={LOUPE.at}
          look={[RULE_X + 0.1, BALL_TOP, 0]}
          size={LOUPE.size}
          span={narrow ? LOUPE.narrow : LOUPE.span}
        >
          <Reading />
        </Inset>
      </CameraBounds>
    </group>
  );
}
