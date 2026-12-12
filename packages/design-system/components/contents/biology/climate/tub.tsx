import { useFrame, useThree } from "@react-three/fiber";
import {
  flowOf,
  insideAt,
  MARK,
  SHELL,
  STRETCH,
  streamOf,
  surfaceOf,
  WALL,
} from "@repo/design-system/components/contents/biology/climate/bath";
import type { Year } from "@repo/design-system/components/contents/biology/climate/budget";
import { BUDGET } from "@repo/design-system/components/contents/biology/climate/budget";
import { simulationStep } from "@repo/design-system/components/contents/simulation/ticker";
import { CameraControls } from "@repo/design-system/components/three/camera/controls";
import { CameraBounds } from "@repo/design-system/components/three/camera/framing";
import { Sweep, Turn } from "@repo/design-system/components/three/form/part";
import { Matter } from "@repo/design-system/components/three/matter/material";
import {
  useVisualReset,
  useVisualScene,
  useVisualStop,
} from "@repo/design-system/components/visual/card";
import { ECOLOGY_COLORS } from "@repo/design-system/lib/material/ecology";
import { PLOT_COLORS } from "@repo/design-system/lib/plot";
import { Array as Arr } from "effect";
import { useEffect, useRef } from "react";
import type { Mesh } from "three";

/** The bathwater, a little deeper in tone than the glaze it lies on. */
const WATER = ECOLOGY_COLORS.bathwater;

/** The years a pathway runs, from 2024 to 2100. */
const SPAN = 2100 - BUDGET.startYear;

/** Played, ten years pass each second, and the tub rests a moment at 2100. */
const PACE = 10;
const REST = 1.2;

/** Where the filler's spout pours, over the tub's left end. */
const SPOUT = [-0.62, 0.9, 0] as const;

/** Where the waste lets the water out: past the tub's right end, over a floor drain. */
const OUTLET = [1.02, 0.1, 0] as const;

/** A flat disc one unit across, facing up: the water's surface, the drain's grate. */
const DISC = [
  [1, 0],
  [0, 0],
] as const;

/** The wet line where the water meets the glaze: a thin band one unit across. */
const WATERLINE = [
  [1, 0.003],
  [1, -0.004],
] as const;

/** A column of water one unit across and one unit tall, from its foot up. */
const COLUMN = [
  [0, 0],
  [1, 0],
  [1, 1],
  [0, 1],
] as const;

/** A short cast foot under each corner of the tub: a ball on a flared stem. */
const FOOT = [
  [0, 0],
  [0.034, 0.004],
  [0.04, 0.03],
  [0.026, 0.07],
  [0.02, 0.11],
  [0.03, 0.15],
  [0, 0.155],
] as const;

/** The feet stand under the flat of the tub's floor. */
const FEET = [
  [-0.52, -0.17],
  [-0.52, 0.17],
  [0.52, -0.17],
  [0.52, 0.17],
] as const;

/** The floor-standing filler: a column from the floor that bends over the rim into a spout. */
const FILLER = {
  bend: 0.08,
  kind: "route",
  points: [
    [-1.02, 0, 0],
    [-1.02, 1.04, 0],
    [-0.62, 1.04, 0],
    [SPOUT[0], SPOUT[1] + 0.02, 0],
  ],
} as const;

/** The waste: from the plug under the tub's floor, down, and out past its right end. */
const WASTE = {
  bend: 0.03,
  kind: "route",
  points: [
    [0.6, 0.16, 0],
    [0.6, OUTLET[1], 0],
    [OUTLET[0], OUTLET[1], 0],
    [OUTLET[0], OUTLET[1] - 0.012, 0],
  ],
} as const;

/** The filler's base flange, its mixer body and its spout's nozzle, turned in chrome. */
const FLANGE = [
  [0, 0],
  [0.07, 0],
  [0.068, 0.012],
  [0.03, 0.03],
  [0, 0.03],
] as const;
const MIXER = [
  [0, 0],
  [0.03, 0],
  [0.034, 0.02],
  [0.034, 0.1],
  [0.03, 0.12],
  [0, 0.12],
] as const;
const NOZZLE = [
  [0, 0],
  [0.018, 0],
  [0.022, 0.03],
  [0.02, 0.05],
  [0, 0.05],
] as const;

/** The painted line round the inside of the tub at the level before industry, as a closed ring. */
const RING = Arr.makeBy(49, (step): readonly [number, number, number] => {
  const angle = (step / 48) * 2 * Math.PI;
  const radius = insideAt(MARK) - 0.001;
  return [radius * Math.sin(angle), MARK, radius * Math.cos(angle)];
});

/**
 * The bath's clock: the pathway and the mode it shows, the year it stands
 * at counted from 2024, how long it has rested at 2100, and whether the
 * card played on the last frame.
 */
function startClock(pathway: readonly Year[], record: boolean) {
  return { pathway, record, rest: 0, shown: false, year: SPAN };
}

/**
 * Moves the clock on by `delta` seconds while the card plays: the years run
 * at ten a second to 2100, rest there, and start again from 2024. A card
 * that starts playing while it shows 2100 starts again at once.
 */
function runYears(clock: ReturnType<typeof startClock>, delta: number) {
  if (!clock.shown && clock.year >= SPAN) {
    clock.year = 0;
  }
  if (clock.year < SPAN) {
    clock.year = Math.min(SPAN, clock.year + simulationStep(delta) * PACE);
    return;
  }
  clock.rest += simulationStep(delta);
  if (clock.rest > REST) {
    clock.year = 0;
    clock.rest = 0;
  }
}

/**
 * An enamelled cast-iron soaking tub as a model of the air: a floor-standing
 * chrome filler pours in the year's CO2 emissions, the waste lets out what
 * the ocean and the land take up, and the water stands at the CO2 level. The
 * streams run as wide as their flows, at the same width per GtC, and a line
 * painted round the inside marks the level before industry. Played, the
 * pathway runs from 2024 to 2100 at ten years a second, rests at 2100 and
 * starts again; reading the `record`, the tap is shut, the plug is in, and
 * the water stands at the record's `level`.
 */
export function CarbonBath({
  level,
  pathway,
  record,
}: {
  readonly level: number;
  readonly pathway: readonly Year[];
  readonly record: boolean;
}) {
  const invalidate = useThree((state) => state.invalidate);
  const playing = useVisualScene((card) => card.playing, false);
  const water = useRef<Mesh>(null);
  const line = useRef<Mesh>(null);
  const pour = useRef<Mesh>(null);
  const spill = useRef<Mesh>(null);
  const clock = useRef(startClock(pathway, record));

  // Each render asks for a frame, so a new pathway shows while the card rests.
  useEffect(() => {
    invalidate();
  });
  useVisualStop(() => {
    clock.current.year = 0;
    invalidate();
  });
  useVisualReset(() => {
    clock.current.year = SPAN;
    invalidate();
  });

  useFrame((_, delta) => {
    const state = clock.current;
    // A new pathway replays from 2024 while the card plays, and shows 2100 while it rests.
    if (state.pathway !== pathway || state.record !== record) {
      state.pathway = pathway;
      state.record = record;
      state.year = playing && !record ? 0 : SPAN;
      state.rest = 0;
    }
    if (playing && !record) {
      runYears(state, delta);
    }
    state.shown = playing;
    const flow = record
      ? { emitted: 0, level, taken: 0 }
      : flowOf(pathway, BUDGET.startYear + state.year);
    const surface = surfaceOf(flow.level);
    const reach = insideAt(surface) - 0.003;
    water.current?.position.set(0, surface, 0);
    water.current?.scale.set(reach, 1, reach);
    line.current?.position.set(0, surface, 0);
    line.current?.scale.set(reach + 0.002, 1, reach + 0.002);
    const inflow = streamOf(flow.emitted);
    pour.current?.position.set(SPOUT[0], surface, SPOUT[2]);
    pour.current?.scale.set(inflow, SPOUT[1] - surface, inflow);
    const outflow = streamOf(flow.taken);
    spill.current?.scale.set(outflow, OUTLET[1] - 0.012, outflow);
    if (pour.current !== null && spill.current !== null) {
      pour.current.visible = !record;
      spill.current.visible = !record;
    }
  });

  return (
    <group>
      <CameraControls
        cameraPosition={[0.25, 1.85, 1.85]}
        cameraTarget={[0, 0.36, 0]}
        fov={34}
        framing="content"
        maxDistance={6}
        minDistance={1.2}
      />
      <CameraBounds
        bounds={{
          x: { max: 1.06, min: -1.06 },
          y: { max: 1.08, min: 0 },
          z: { max: 0.38, min: -0.38 },
        }}
      >
        <group scale={[STRETCH, 1, 1]}>
          <mesh castShadow receiveShadow>
            <Turn profile={SHELL} wall={WALL} />
            <Matter of="porcelain" />
          </mesh>
          <mesh>
            <Sweep path={RING} radius={0.0035} />
            <Matter color={PLOT_COLORS.slate} of="paint" />
          </mesh>
          <mesh ref={water}>
            <Turn profile={DISC} />
            <Matter color={WATER} of="liquid" opacity={0.78} />
          </mesh>
          <mesh ref={line}>
            <Turn profile={WATERLINE} />
            <Matter color={WATER} of="paint" opacity={0.85} />
          </mesh>
        </group>
        {Arr.map(FEET, ([x, z]) => (
          <mesh castShadow key={`${x}-${z}`} position={[x, 0, z]}>
            <Turn profile={FOOT} />
            <Matter of="chrome" />
          </mesh>
        ))}
        <mesh castShadow>
          <Sweep path={FILLER} radius={0.016} />
          <Matter of="chrome" />
        </mesh>
        <mesh castShadow position={[FILLER.points[0][0], 0, 0]}>
          <Turn profile={FLANGE} />
          <Matter of="chrome" />
        </mesh>
        <mesh castShadow position={[FILLER.points[0][0], 0.5, 0]}>
          <Turn profile={MIXER} />
          <Matter of="chrome" />
        </mesh>
        <mesh castShadow position={[SPOUT[0], SPOUT[1], 0]}>
          <Turn profile={NOZZLE} />
          <Matter of="chrome" />
        </mesh>
        <mesh castShadow>
          <Sweep path={WASTE} radius={0.014} />
          <Matter of="chrome" />
        </mesh>
        <mesh position={[OUTLET[0], 0.001, 0]} scale={0.06}>
          <Turn profile={DISC} />
          <Matter finish="knurled" of="chrome" />
        </mesh>
      </CameraBounds>
      <CameraBounds exclude>
        <mesh ref={pour}>
          <Turn profile={COLUMN} />
          <Matter color={WATER} of="liquid" />
        </mesh>
        <mesh position={[OUTLET[0], 0, 0]} ref={spill}>
          <Turn profile={COLUMN} />
          <Matter color={WATER} of="liquid" />
        </mesh>
      </CameraBounds>
    </group>
  );
}
