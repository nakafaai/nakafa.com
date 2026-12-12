import { useFrame, useThree } from "@react-three/fiber";
import {
  NO_DIVISION,
  stepDivision,
} from "@repo/design-system/components/contents/mathematics/bacterial/division";
import {
  divisionPlan,
  placeCells,
} from "@repo/design-system/components/contents/mathematics/bacterial/layout";
import { CameraControls } from "@repo/design-system/components/three/camera/controls";
import { CameraBounds } from "@repo/design-system/components/three/camera/framing";
import { Cocci } from "@repo/design-system/components/three/organism/coccus";
import { isNarrowThreeScene } from "@repo/design-system/components/three/scene";
import { useVisualScene } from "@repo/design-system/components/visual/card";
import { useLayoutEffect, useMemo, useRef, useState } from "react";

/** The most cells a dish ever shows: the growth frame keeps its representative counts under this. */
const MOST = 100;

/** The patch of the slide the colony lies in, in scene units: as wide as the frame is, and this tall. */
const PATCH = { narrow: 2, tall: 2, wide: 2.9 } as const;

/** How high over the slide the colony's frame reaches, in scene units. */
const DEPTH = 0.3;

/**
 * The view down a light microscope at a colony of cocci on a slide. The
 * cells of one generation grow and divide while the card plays, each
 * daughter moving off its parent to its own place, and when a division ends
 * the lesson moves to the next generation. A paused card, or a generation
 * the reader chose, holds still.
 *
 * @param current - How many cells the shown generation starts with
 * @param next - How many cells it divides into
 * @param generation - The generation shown
 * @param interval - How long one generation takes, in milliseconds
 * @param maxGenerations - The last generation
 * @param advance - Moves the lesson to the next generation once a division ends
 */
export function DishScene({
  advance,
  current,
  generation,
  interval,
  maxGenerations,
  next,
}: {
  readonly advance: () => void;
  readonly current: number;
  readonly generation: number;
  readonly interval: number;
  readonly maxGenerations: number;
  readonly next: number;
}) {
  const invalidate = useThree((state) => state.invalidate);
  const narrow = isNarrowThreeScene(
    useThree((state) => state.size),
    1.2
  );
  const playing = useVisualScene((card) => card.playing, false);
  const width = narrow ? PATCH.narrow : PATCH.wide;
  const plan = useMemo(
    () => divisionPlan(current, next, width, PATCH.tall),
    [current, next, width]
  );
  const [cells] = useState(() => new Float32Array(MOST * 3));
  const division = useRef(NO_DIVISION);

  useLayoutEffect(() => {
    placeCells(plan, 0, cells);
    invalidate();
  }, [cells, invalidate, plan]);

  useFrame((_, delta) => {
    const step = stepDivision(division.current, {
      elapsed: delta * 1000,
      generation,
      interval,
      maxGenerations,
      playing,
    });
    division.current = step.division;
    placeCells(plan, step.division.phase, cells);
    if (step.ended) {
      advance();
    }
  });

  return (
    <group>
      <CameraControls
        cameraPosition={[0, 8, 0.001]}
        cameraTarget={[0, 0, 0]}
        fov={28}
        framing="content"
      />
      <CameraBounds
        bounds={{
          x: { max: width / 2, min: -width / 2 },
          y: { max: DEPTH, min: 0 },
          z: { max: PATCH.tall / 2, min: -PATCH.tall / 2 },
        }}
      >
        <group position={[-width / 2, 0, -PATCH.tall / 2]}>
          <Cocci cells={cells} count={plan.length} />
        </group>
      </CameraBounds>
    </group>
  );
}
