import { useFrame, useThree } from "@react-three/fiber";
import {
  FLOOR,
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

/** The streams of water, the deeper body of water in the tub, and the line where it meets the glass. */
const WATER = ECOLOGY_COLORS.bathwater;
const WATER_BODY = ECOLOGY_COLORS.bathwaterDeep;
const WATER_LINE = ECOLOGY_COLORS.bathwaterLine;

/** The years a pathway runs, from 2024 to 2100. */
const SPAN = 2100 - BUDGET.startYear;

/** Played, ten years pass each second, and the tub rests a moment at 2100. */
const PACE = 10;
const REST = 1.2;

/** Where the filler's spout pours, over the tub's left end. */
const SPOUT = [-0.36, 1.14, 0] as const;

/** Where the waste lets the water out: past the tub's right end, over a floor drain. */
const OUTLET = [0.72, 0.2, 0.08] as const;

/** A flat disc one unit across, facing up: the drain's grate. */
const DISC = [
  [1, 0],
  [0, 0],
] as const;

/** The wet line where the water meets the glass: a thin band one unit across. */
const WATERLINE = [
  [1, 0.003],
  [1, -0.003],
] as const;

/** A column of water one unit across and one unit tall, from its foot up: a stream, or the body of the bathwater. */
const COLUMN = [
  [0, 0],
  [1, 0],
  [1, 1],
  [0, 1],
] as const;

/** How far the bathwater reaches from the tub's axis: the inside of the upright wall, a hair in. */
const REACH = insideAt(0.6) - 0.001;

/** A slender chrome leg under each corner of the tub, 30 cm tall: a flared foot, a waisted stem and a cup under the glass. */
const LEG = [
  [0, 0],
  [0.03, 0.004],
  [0.034, 0.03],
  [0.02, 0.08],
  [0.016, 0.24],
  [0.028, 0.29],
  [0.04, 0.3],
  [0, 0.3],
] as const;

/** The legs stand under the flat of the tub's floor. */
const LEGS = [
  [-0.4, -0.22],
  [-0.4, 0.22],
  [0.4, -0.22],
  [0.4, 0.22],
] as const;

/** The floor-standing filler: a column from the floor that bends over the rim into a spout. */
const FILLER = {
  bend: 0.08,
  kind: "route",
  points: [
    [-0.78, 0, 0],
    [-0.78, 1.26, 0],
    [SPOUT[0], 1.26, 0],
    [SPOUT[0], SPOUT[1] + 0.02, 0],
  ],
} as const;

/** The waste: from the plug under the tub's floor, along under it, and out past its right end, pointing down. */
const WASTE = {
  bend: 0.03,
  kind: "route",
  points: [
    [0.3, 0.3, 0],
    [0.3, 0.24, 0],
    [0.3, 0.24, OUTLET[2]],
    [OUTLET[0], 0.24, OUTLET[2]],
    [OUTLET[0], OUTLET[1], OUTLET[2]],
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

/**
 * The dashed line painted round the outside of the glass at the level
 * before industry, 280 ppm, as on the drawn card: 28 dashes, each an arc
 * of about 6 degrees with a gap as long after it.
 */
const DASHES = Arr.makeBy(28, (dash) =>
  Arr.makeBy(5, (step): readonly [number, number, number] => {
    const angle = ((dash + step / 8) / 28) * 2 * Math.PI;
    const radius = SHELL[4][0] + 0.002;
    return [radius * Math.sin(angle), MARK, radius * Math.cos(angle)];
  })
);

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
 * A deep glass soaking tub on chrome legs as a model of the air, seen
 * nearly at eye level so the water's height reads against its clear wall: a
 * floor-standing chrome filler pours in the year's CO2 emissions, the waste
 * lets out what the ocean and the land take up and falls into a floor
 * drain, and the water stands at the CO2 level. The streams run as wide as
 * their flows, at the same width per GtC, and a dashed line painted round
 * the glass marks the level before industry. Played, the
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
    water.current?.position.set(0, FLOOR, 0);
    water.current?.scale.set(REACH, Math.max(0.001, surface - FLOOR), REACH);
    line.current?.position.set(0, surface, 0);
    line.current?.scale.set(REACH + 0.0015, 1, REACH + 0.0015);
    const inflow = streamOf(flow.emitted);
    pour.current?.position.set(SPOUT[0], surface, SPOUT[2]);
    pour.current?.scale.set(inflow, SPOUT[1] - surface, inflow);
    const outflow = streamOf(flow.taken);
    spill.current?.scale.set(outflow, OUTLET[1], outflow);
    if (pour.current !== null && spill.current !== null) {
      pour.current.visible = !record;
      spill.current.visible = !record;
    }
  });

  return (
    <group>
      <CameraControls
        cameraPosition={[0.55, 0.92, 2.5]}
        cameraTarget={[0, 0.6, 0]}
        fov={32}
        framing="content"
        maxDistance={6}
        minDistance={1.2}
      />
      <CameraBounds
        bounds={{
          x: { max: 0.78, min: -0.84 },
          y: { max: 1.28, min: 0 },
          z: { max: 0.3, min: -0.3 },
        }}
      >
        <group scale={[STRETCH, 1, 1]}>
          <mesh castShadow receiveShadow>
            <Turn profile={SHELL} wall={WALL} />
            <Matter of="glass" opacity={0.14} />
          </mesh>
          {Arr.map(DASHES, (dash) => (
            <mesh key={dash[0][0] * 1000 + dash[0][2]}>
              <Sweep path={dash} radius={0.004} />
              <Matter color={PLOT_COLORS.slate} of="paint" />
            </mesh>
          ))}
          <mesh ref={water}>
            <Turn profile={COLUMN} />
            <Matter color={WATER_BODY} of="liquid" opacity={1} />
          </mesh>
          <mesh ref={line}>
            <Turn profile={WATERLINE} />
            <Matter color={WATER_LINE} of="paint" />
          </mesh>
        </group>
        {Arr.map(LEGS, ([x, z]) => (
          <mesh castShadow key={`${x}-${z}`} position={[x, 0, z]}>
            <Turn profile={LEG} />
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
        <mesh castShadow position={[FILLER.points[0][0], 0.6, 0]}>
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
        <mesh position={[OUTLET[0], 0.001, OUTLET[2]]} scale={0.07}>
          <Turn profile={DISC} />
          <Matter finish="knurled" of="chrome" />
        </mesh>
      </CameraBounds>
      <CameraBounds exclude>
        <mesh ref={pour}>
          <Turn profile={COLUMN} />
          <Matter color={WATER} of="liquid" opacity={0.9} />
        </mesh>
        <mesh position={[OUTLET[0], 0, OUTLET[2]]} ref={spill}>
          <Turn profile={COLUMN} />
          <Matter color={WATER} of="liquid" opacity={0.9} />
        </mesh>
      </CameraBounds>
    </group>
  );
}
