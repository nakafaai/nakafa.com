import { useFrame } from "@react-three/fiber";
import { VelocityArrow } from "@repo/design-system/components/contents/physics/kinematics/arrow";
import type { Course } from "@repo/design-system/components/contents/physics/vector/bearing/voyage";
import {
  clearOf,
  voyageCorners,
  voyageDisplacement,
  voyagePoint,
} from "@repo/design-system/components/contents/physics/vector/bearing/voyage";
import { VectorLabel } from "@repo/design-system/components/contents/physics/vector/label";
import { splitLabels } from "@repo/design-system/components/contents/physics/vector/split";
import { useQuantity } from "@repo/design-system/components/contents/simulation/quantity";
import { simulationStep } from "@repo/design-system/components/contents/simulation/ticker";
import { InlineMath } from "@repo/design-system/components/markdown/math";
import { GuideLine } from "@repo/design-system/components/three/apparatus/guide";
import { CameraBounds } from "@repo/design-system/components/three/camera/framing";
import { Isle } from "@repo/design-system/components/three/habitat/isle";
import { Sea } from "@repo/design-system/components/three/stage/sea";
import type { FerryRig } from "@repo/design-system/components/three/vessel/ferry";
import {
  FERRY_LENGTH,
  Ferry,
} from "@repo/design-system/components/three/vessel/ferry";
import { Pier } from "@repo/design-system/components/three/vessel/pier";
import {
  useVisualScene,
  useVisualStop,
} from "@repo/design-system/components/visual/card";
import { getColor } from "@repo/design-system/lib/color";
import { MARINE_COLORS } from "@repo/design-system/lib/material/marine";
import { PLOT_COLORS } from "@repo/design-system/lib/plot";
import { Array as Arr, Option } from "effect";
import { Suspense, useMemo, useRef } from "react";

/** How many metres of the scene one kilometre of the voyage takes: a real 34 m ferry reads beside a route of a few hundred metres. */
const SCALE = 25;

/** How long the broadest ripples on the sea are, in metres: wind-ruffled water seen from the air. */
const RIPPLE = 1.5;

/** How far the pier's causeway runs back toward the shore, in metres. */
const PIER_REACH = 90;

/** How long the voyage plays, and how long the boat waits at its end before it sails again, in wall seconds. */
const PLAY_SECONDS = 6;
const HOLD_SECONDS = 1.5;

/**
 * How far the components' arrows stand clear of the water, in metres, so the
 * sky lights their whole round and they read against the sea; and how high
 * the top of the displacement's arrow stands, under the ferry's deck, so the
 * ferry sails over it with nothing of the arrow showing through it.
 */
const PART_CLEAR = 0.3;
const WHOLE_TOP = 1.35;

/** How high the north line and the bearing's arc lie over the water, in metres. */
const LINE_HEIGHT = 0.4;

/** How thick an arrow is and how far a label stands from it, as shares of the voyage's size. */
const THICK = 0.011;
const GAP = 0.09;

/** The size of a label's letters, as a share of the voyage's size. */
const LETTERS = 0.03;

/** How far the bearing's arc swings from its corner, as a share of the last leg. */
const ARC = 0.3;

/** The bearing under which its arc is too narrow to hold its label, in degrees. */
const NARROW = 24;

/** How many pieces the bearing's arc is drawn with. */
const ARC_STEPS = 32;

/**
 * Where the islets might stand round the harbour, as shares of the length
 * sailed east and north, and their size as a share of it. Only those clear
 * of every leg, arrow and label are drawn.
 */
const ISLETS = [
  { east: -0.3, north: 0.32, size: 0.1 },
  { east: 0.38, north: -0.22, size: 0.08 },
  { east: -0.32, north: -0.3, size: 0.12 },
  { east: 0.72, north: 0.18, size: 0.09 },
  { east: 0.2, north: 0.78, size: 0.08 },
  { east: -0.62, north: 0.7, size: 0.1 },
  { east: 0.7, north: -0.66, size: 0.1 },
  { east: -0.18, north: -0.82, size: 0.09 },
  { east: -0.78, north: -0.1, size: 0.08 },
] as const;

/** A point of the map, in kilometres east and north, as a point of the scene at a height. */
function placed(
  { east, north }: { readonly east: number; readonly north: number },
  height: number
) {
  return [east * SCALE, height, -north * SCALE] as const;
}

/**
 * The voyage on the sea, seen straight down from the air: the ferry pier it
 * starts from, the dashed route of its legs on the water, the ferry sailing it,
 * the bearing of the last leg measured clockwise from north, and the
 * displacement from the harbour (violet) split into its east (teal) and
 * north (amber) components, each with its value in kilometres. East is +x
 * and north is -z.
 */
export function VoyageScene({
  courses,
}: {
  readonly courses: readonly [Course, ...Course[]];
}) {
  const quantity = useQuantity();
  const playing = useVisualScene((card) => card.playing, false);
  const ferry = useRef<FerryRig>(null);
  const clock = useRef({ run: PLAY_SECONDS, water: 0 });
  const corners = voyageCorners(courses);
  const moved = voyageDisplacement(courses);
  const last = Arr.lastNonEmpty(courses);
  const berth = (Arr.headNonEmpty(courses).bearing * Math.PI) / 180;
  const turn = Option.getOrElse(
    Arr.get(corners, corners.length - 2),
    () => ORIGIN
  );
  const size =
    Math.max(
      ...Arr.map(corners, (corner) => Math.abs(corner.east)),
      ...Arr.map(corners, (corner) => Math.abs(corner.north)),
      moved.path * 0.4
    ) * SCALE;
  const gap = (size * GAP) / SCALE;
  const labels = splitLabels(
    moved.east,
    moved.north,
    gap,
    (2 * size * THICK) / SCALE
  );
  const corner = { east: moved.east, north: 0 };
  const end = { east: moved.east, north: moved.north };
  const reach = last.distance * ARC;
  const arc = useMemo(
    () =>
      Arr.makeBy(ARC_STEPS + 1, (step) => {
        const angle = (((step / ARC_STEPS) * last.bearing) / 180) * Math.PI;
        return placed(
          {
            east: turn.east + reach * Math.sin(angle),
            north: turn.north + reach * Math.cos(angle),
          },
          LINE_HEIGHT
        );
      }),
    [last.bearing, reach, turn.east, turn.north]
  );
  // The bearing's label stands past the middle of its arc; an arc too
  // narrow to hold it keeps it west of the north line instead.
  const half = (last.bearing / 360) * Math.PI;
  const narrow = last.bearing < NARROW;
  const angleLabel = {
    east: narrow
      ? turn.east - gap * 1.2
      : turn.east + reach * 1.3 * Math.sin(half),
    north: narrow
      ? turn.north + reach * 0.7
      : turn.north + reach * 1.3 * Math.cos(half),
  };
  const route = Arr.map(corners, (point) => placed(point, 0.08));
  // Every leg, arrow and label the islets keep clear of, each as its two ends.
  const taken: Parameters<typeof clearOf>[2] = [
    ...Arr.zip(corners, Arr.drop(corners, 1)),
    [ORIGIN, corner],
    [corner, end],
    [turn, angleLabel],
    [labels.east, labels.east],
    [labels.north, labels.north],
    [labels.whole, labels.whole],
    [
      ORIGIN,
      {
        east: (-Math.sin(berth) * (PIER_REACH + 35)) / SCALE,
        north: (-Math.cos(berth) * (PIER_REACH + 35)) / SCALE,
      },
    ],
  ];
  const islets = Arr.filter(ISLETS, (islet) =>
    clearOf(
      { east: islet.east * moved.path, north: islet.north * moved.path },
      islet.size * moved.path * 1.5 + gap,
      taken
    )
  );

  // The camera frames every corner, the bearing's arc and every label, with
  // room round them for the letters of the labels.
  const finish = (last.bearing * Math.PI) / 180;
  const marks = [
    ...pierHead(berth),
    ...corners,
    {
      east: end.east + (Math.sin(finish) * FERRY_LENGTH) / SCALE,
      north: end.north + (Math.cos(finish) * FERRY_LENGTH) / SCALE,
    },
    corner,
    angleLabel,
    { east: turn.east, north: turn.north + reach * 1.2 },
    ...Arr.makeBy(9, (step) => {
      const angle = (((step / 8) * last.bearing) / 180) * Math.PI;
      return {
        east: turn.east + reach * Math.sin(angle),
        north: turn.north + reach * Math.cos(angle),
      };
    }),
    labels.east,
    labels.north,
    labels.whole,
  ];
  const room = gap * 0.9;
  const span =
    Math.max(
      Math.max(...Arr.map(marks, (mark) => mark.east)) -
        Math.min(...Arr.map(marks, (mark) => mark.east)),
      Math.max(...Arr.map(marks, (mark) => mark.north)) -
        Math.min(...Arr.map(marks, (mark) => mark.north))
    ) * SCALE;
  const thick = span * THICK;
  const letters = span * LETTERS;
  const frame = {
    x: {
      max: (Math.max(...Arr.map(marks, (mark) => mark.east)) + room) * SCALE,
      min: (Math.min(...Arr.map(marks, (mark) => mark.east)) - room) * SCALE,
    },
    y: { max: LINE_HEIGHT, min: 0 },
    z: {
      max: -(Math.min(...Arr.map(marks, (mark) => mark.north)) - room) * SCALE,
      min: -(Math.max(...Arr.map(marks, (mark) => mark.north)) + room) * SCALE,
    },
  };

  useVisualStop(() => {
    clock.current.run = 0;
  });

  useFrame((_, delta) => {
    const step = simulationStep(delta);
    const time = clock.current;
    time.water += step;
    if (playing) {
      time.run =
        time.run + step > PLAY_SECONDS + HOLD_SECONDS ? 0 : time.run + step;
    }
    const share = Math.min(1, time.run / PLAY_SECONDS);
    const at = voyagePoint(courses, share * moved.path);
    const heading = (at.bearing * Math.PI) / 180;
    // The voyage's point is the ferry's stern, so at rest the arrows end at
    // its stern and none of them lies under it.
    ferry.current?.drive(
      at.east * SCALE + (Math.sin(heading) * FERRY_LENGTH) / 2,
      -at.north * SCALE - (Math.cos(heading) * FERRY_LENGTH) / 2,
      Math.PI / 2 - heading,
      playing && share < 1 ? (moved.path * SCALE) / PLAY_SECONDS : 0,
      time.water
    );
  });

  return (
    <group>
      <CameraBounds bounds={frame}>
        <group
          position={placed(
            {
              east: -Math.sin(berth) / SCALE,
              north: -Math.cos(berth) / SCALE,
            },
            0
          )}
          rotation={[0, Math.PI / 2 - berth, 0]}
        >
          <Pier reach={PIER_REACH} />
        </group>
        <Ferry color={MARINE_COLORS.hull} level={0} ref={ferry} />
        <GuideLine
          color={getColor("WHITE")}
          dashed
          dashSize={size * 0.025}
          gapSize={size * 0.018}
          lineWidth={2.5}
          opacity={0.85}
          points={route}
        />
        <GuideLine
          color={PLOT_COLORS.fuchsia}
          dashed
          dashSize={size * 0.02}
          gapSize={size * 0.015}
          lineWidth={2.5}
          points={[
            placed(turn, LINE_HEIGHT),
            placed(
              { east: turn.east, north: turn.north + reach * 1.2 },
              LINE_HEIGHT
            ),
          ]}
        />
        <GuideLine color={PLOT_COLORS.fuchsia} lineWidth={3.5} points={arc} />
        <VectorLabel
          color={PLOT_COLORS.fuchsia}
          position={placed(angleLabel, LINE_HEIGHT)}
          size={letters}
        >
          <InlineMath math={quantity(last.bearing, "^\\circ", 0)} />
        </VectorLabel>
        <VelocityArrow
          color={PLOT_COLORS.teal}
          from={placed(ORIGIN, PART_CLEAR + thick * 0.8)}
          thick={thick * 0.8}
          to={placed(corner, PART_CLEAR + thick * 0.8)}
        />
        <VelocityArrow
          color={PLOT_COLORS.amber}
          from={placed(corner, PART_CLEAR + thick * 0.8)}
          thick={thick * 0.8}
          to={placed(end, PART_CLEAR + thick * 0.8)}
        />
        <VelocityArrow
          color={PLOT_COLORS.violet}
          from={placed(ORIGIN, WHOLE_TOP - thick)}
          thick={thick}
          to={placed(end, WHOLE_TOP - thick)}
        />
        {labels.east.shown && (
          <VectorLabel
            color={PLOT_COLORS.teal}
            position={placed(labels.east, LINE_HEIGHT)}
            size={letters}
          >
            <InlineMath math={quantity(moved.east, "\\text{ km}", 2)} />
          </VectorLabel>
        )}
        {labels.north.shown && (
          <VectorLabel
            color={PLOT_COLORS.amber}
            position={placed(labels.north, LINE_HEIGHT)}
            size={letters}
          >
            <InlineMath math={quantity(moved.north, "\\text{ km}", 2)} />
          </VectorLabel>
        )}
        {moved.size * SCALE >= 2 * thick && (
          <VectorLabel
            color={PLOT_COLORS.violet}
            position={placed(labels.whole, LINE_HEIGHT)}
            size={letters}
          >
            <InlineMath math={quantity(moved.size, "\\text{ km}", 2)} />
          </VectorLabel>
        )}
      </CameraBounds>
      <CameraBounds exclude>
        <Suspense fallback={null}>
          <Sea
            color={MARINE_COLORS.sea}
            level={0}
            ripple={RIPPLE}
            swell={1.2}
          />
        </Suspense>
        {Arr.map(islets, (islet) => (
          <Isle
            at={[
              islet.east * moved.path * SCALE,
              -islet.north * moved.path * SCALE,
            ]}
            height={islet.size * moved.path * SCALE * 0.35}
            key={`${islet.east}:${islet.north}`}
            radius={islet.size * moved.path * SCALE}
          />
        ))}
      </CameraBounds>
    </group>
  );
}

/**
 * The corners of the pier's head behind the harbour, where the ferry's stern
 * lies at its berth, in kilometres east and north, so the camera frames the
 * harbour the voyage leaves.
 */
function pierHead(berth: number) {
  const back = { east: -Math.sin(berth), north: -Math.cos(berth) };
  const side = { east: Math.cos(berth), north: -Math.sin(berth) };
  return Arr.flatMap([1, 15], (behind) =>
    Arr.map([-13, 13], (across) => ({
      east: (back.east * behind + side.east * across) / SCALE,
      north: (back.north * behind + side.north * across) / SCALE,
    }))
  );
}

/** The harbour, where the voyage and its displacement start. */
const ORIGIN = { east: 0, north: 0 } as const;
