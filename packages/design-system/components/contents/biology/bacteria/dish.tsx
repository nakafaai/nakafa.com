import { useFrame } from "@react-three/fiber";
import type { Swimmer } from "@repo/design-system/components/contents/biology/bacteria/microbe";
import {
  keepInDish,
  keepOffGrain,
  SWIM,
  stepSwimmer,
} from "@repo/design-system/components/contents/biology/bacteria/microbe";
import { useSimulationClock } from "@repo/design-system/components/contents/simulation/clock";
import { hashUnit } from "@repo/design-system/components/contents/simulation/grain";
import { simulationStep } from "@repo/design-system/components/contents/simulation/ticker";
import { CameraControls } from "@repo/design-system/components/three/camera/controls";
import { CameraBounds } from "@repo/design-system/components/three/camera/framing";
import { Turn } from "@repo/design-system/components/three/form/part";
import { Matter } from "@repo/design-system/components/three/matter/material";
import type { Motor } from "@repo/design-system/components/three/organism/bacillus";
import { Bacillus } from "@repo/design-system/components/three/organism/bacillus";
import { Body } from "@repo/design-system/components/three/organism/body";
import { loftBody } from "@repo/design-system/components/three/organism/loft";
import {
  useVisualReset,
  useVisualStop,
} from "@repo/design-system/components/visual/card";
import { Array as Arr, Schema } from "effect";
import type { RefObject } from "react";
import { createRef, useRef, useState } from "react";
import type { Group, InstancedMesh } from "three";
import { Object3D } from "three";

/** One scene unit is ten micrometres of the dish. */
const UNIT = 0.1;

/** The dish is 400 µm across; the sugar crystal lies at its right edge. */
const DISH = 400;

/** The sketch runs four times faster than life, so a minute takes fifteen seconds. */
const TIME_LAPSE = 4;

/** The dish starts over after two minutes of its own time. */
const RUN = 120;

/** The two cells start side by side, 100 µm left of the middle. */
const START_X = -100;

/** Where the sugar crystal lies, in micrometres from the dish's middle, near its right wall. */
const CRYSTAL_X = DISH / 2 - 42;

/** The crystal as a grain the cells glance off: its reach and a cell's half length. */
const GRAIN = { radius: 52, x: CRYSTAL_X, y: 0 } as const;

/**
 * Each cell is drawn thirteen times its size, 26 µm by 12 µm, so the eye
 * finds it in a field 400 µm across.
 */
const CELL = { long: 2.6, thick: 1.15 } as const;

/**
 * How far a cell's middle stays from the well's wall, in micrometres: half
 * its drawn body and the length of its flagella, so no flagellum passes
 * through the glass.
 */
const CELL_REACH = 60;

/** The glass wall of the well, a ring one unit across from the glass up, drawn at the dish's edge. */
const WELL = [
  [1.04, 0],
  [1.04, 0.06],
  [1, 0.06],
  [1, 0],
] as const;

/** A bead of trail is laid every this many micrometres a cell swims. */
const BEAD_STEP = 3;

/** The most beads a trail holds: two minutes at 25 µm/s, laid every 3 µm. */
const BEADS = 1024;

/** How fast the motors turn the bundle as the eye sees it, in radians a second. */
const SPIN = { run: 18, tumble: -9 } as const;

/**
 * How quickly a scattered bundle gathers again after a tumble, per second: a
 * tumble lasts a tenth of a second, so the bundle flies apart and closes in
 * a flick.
 */
const GATHER = 40;

/** How far each cell has come toward the sugar, and the dish time, read back to the card. */
export const ProgressSchema = Schema.Struct({
  mutant: Schema.Finite,
  seconds: Schema.Finite,
  sensing: Schema.Finite,
});
type Progress = typeof ProgressSchema.Type;

/** A tiny flat bead of trail, laid on the glass where a cell has been. */
const BEAD = [
  [0.16, 0],
  [0.13, 0.02],
  [0, 0.03],
] as const;

/**
 * The seeds of each cell's random turns. With Berg's numbers in `SWIM` the
 * sensing cell is ahead of the mutant about three quarters of the time in a
 * well this small (3,540 seed pairs, from 8 s to 120 s), because both soon
 * reach its walls. This pair shows that typical outcome from the eighth
 * second on, so a learner sees the drift and not the noise.
 */
const SEEDS = { mutant: 59, sensing: 35 } as const;

/** A fresh cell at the start line `y` micrometres off the dish's axis, pointing a seeded random way. */
function newSwimmer(seed: number, y: number): Swimmer {
  return {
    heading: hashUnit(seed, 0) * Math.PI * 2,
    left: SWIM.run,
    runs: 0,
    tumbling: false,
    x: START_X,
    y,
  };
}

/** The sections of a sucrose crystal along its length: a prism with bevelled ends. */
const PRISM = Arr.map(
  [
    [-2.7, 0, 0.42],
    [-2.55, 0.45, 0.62],
    [-2.35, 0.9, 0.74],
    [-2.1, 1.12, 0.78],
    [-1, 1.16, 0.8],
    [0, 1.18, 0.8],
    [1, 1.16, 0.8],
    [2.1, 1.12, 0.78],
    [2.35, 0.9, 0.74],
    [2.55, 0.45, 0.62],
    [2.7, 0, 0.42],
  ] as const,
  ([x, wide, tall]) => ({ centre: [x, 0.7, 0] as const, tall, wide })
);

/**
 * A sucrose crystal about 54 µm long, drawn at the dish's own scale: a clear
 * monoclinic prism with bevelled ends, lying on the glass.
 */
function crystalShape(detail: number) {
  return [
    loftBody({
      along: Math.max(24, Math.round(64 * detail)),
      around: Math.max(24, Math.round(96 * detail)),
      belly: 0,
      lump: 0,
      paint: (_along, _around, color) => {
        color.setRGB(1, 1, 1);
      },
      relief: () => 0,
      seed: 7,
      square: 24,
      stations: PRISM,
      up: [0, 1, 0],
    }),
  ];
}

/** A flat disc of the sugar spreading through the water, one ring of its halo. */
const HALO_DISC = [
  [1, 0],
  [0, 0],
] as const;

/**
 * The halo's discs, in micrometres: the first fills the well, and each next
 * one is smaller and nearer the crystal, so the stack is richest at the
 * crystal and thins across the well to its far side, and none passes the
 * well's wall.
 */
const HALO = Arr.makeBy(16, (step) => {
  const share = step / 15;
  return {
    radius: DISH / 2 - 5 - share * 170,
    x: share * CRYSTAL_X,
  };
});

/**
 * A cell in the dish, in micrometres: its state, its motors, its body and
 * the beads of its trail, with how many it has laid and where the last lies.
 */
function makeLane(sensing: boolean, phase: number) {
  const motor: RefObject<Motor> = { current: { phase, splay: 0 } };
  const seed = sensing ? SEEDS.sensing : SEEDS.mutant;
  const y = sensing ? -40 : 40;
  return {
    beads: createRef<InstancedMesh>(),
    cell: createRef<Group>(),
    laid: { count: 0, x: 0, y: 0 },
    motor,
    seed,
    sensing,
    swimmer: newSwimmer(seed, y),
    y,
  };
}
type Lane = ReturnType<typeof makeLane>;

/** Lays a bead of trail where the cell now is, once it has moved far enough. */
function layBead(lane: Lane, place: Object3D) {
  const beads = lane.beads.current;
  const { x, y } = lane.swimmer;
  if (
    beads === null ||
    (lane.laid.count > 0 &&
      Math.hypot(x - lane.laid.x, y - lane.laid.y) < BEAD_STEP)
  ) {
    return;
  }
  place.position.set(x * UNIT, 0.01, y * UNIT);
  place.updateMatrix();
  beads.setMatrixAt(lane.laid.count % BEADS, place.matrix);
  beads.instanceMatrix.needsUpdate = true;
  lane.laid.count += 1;
  lane.laid.x = x;
  lane.laid.y = y;
  beads.count = Math.min(lane.laid.count, BEADS);
}

/** Moves the cell's body and its motors to its state now. */
function showCell(lane: Lane, delta: number) {
  const cell = lane.cell.current;
  const { heading, tumbling, x, y } = lane.swimmer;
  if (cell !== null) {
    cell.position.set(x * UNIT, 0.5, y * UNIT);
    cell.rotation.set(0, -heading, 0);
  }
  const motor = lane.motor.current;
  motor.phase += delta * (tumbling ? SPIN.tumble : SPIN.run);
  motor.splay = tumbling
    ? 1
    : Math.max(0, motor.splay - delta * GATHER * motor.splay - delta);
}

/** Puts a lane back at the start line with no trail. */
function restart(lane: Lane) {
  lane.swimmer = newSwimmer(lane.seed, lane.y);
  lane.laid.count = 0;
  lane.motor.current.splay = 0;
  const beads = lane.beads.current;
  if (beads !== null) {
    beads.count = 0;
  }
}

/**
 * The dish under the microscope: a sugar crystal at its right edge and two
 * Escherichia coli cells that run and tumble, the teal one sensing the sugar
 * and the grey one without receptors, each leaving a faint trail of where it
 * has been. The card's clock runs the dish four times faster than life; it
 * reports how far each cell has come toward the sugar twice a second, and
 * starts over after two minutes of dish time.
 */
export function ChemotaxisDish({
  mutantTint,
  onProgress,
  sensingTint,
  sugarTint,
}: {
  readonly mutantTint: string;
  readonly onProgress: (progress: Progress) => void;
  readonly sensingTint: string;
  readonly sugarTint: string;
}) {
  const { advance, time } = useSimulationClock(0);
  const place = useRef(new Object3D());
  const reported = useRef(-1);
  const [lanes] = useState(
    () => [makeLane(true, 0), makeLane(false, 1.7)] as const
  );

  const rewind = () => {
    for (const lane of lanes) {
      restart(lane);
    }
    reported.current = -1;
  };
  useVisualStop(rewind);
  useVisualReset(rewind);

  useFrame((_, delta) => {
    const before = time.current;
    const now = advance(delta);
    if (now > RUN) {
      rewind();
      time.current = 0;
    }
    const step = Math.max(0, time.current - before) * TIME_LAPSE;
    const shown = time.current > before ? simulationStep(delta) : 0;
    for (const lane of lanes) {
      if (step > 0) {
        lane.swimmer = keepOffGrain(
          keepInDish(
            stepSwimmer(lane.swimmer, step, lane.sensing, (runs, salt) =>
              hashUnit(runs * 7 + lane.seed, salt)
            ),
            DISH / 2 - CELL_REACH
          ),
          GRAIN
        );
        layBead(lane, place.current);
      }
      showCell(lane, shown);
    }
    const seconds = time.current * TIME_LAPSE;
    if (reported.current < 0 || seconds - reported.current > 0.5) {
      reported.current = seconds;
      onProgress({
        mutant: lanes[1].swimmer.x - START_X,
        seconds,
        sensing: lanes[0].swimmer.x - START_X,
      });
    }
  });

  return (
    <group>
      <CameraControls
        cameraPosition={[0, 45, 7]}
        cameraTarget={[0, 0, 0]}
        fov={30}
        framing="content"
        maxDistance={80}
        minDistance={8}
      />
      <CameraBounds
        bounds={{
          center: [0, 0, 0],
          kind: "ring",
          normal: [0, 1, 0],
          radius: (DISH / 2) * UNIT * 1.05,
        }}
      >
        <mesh scale={[(DISH / 2) * UNIT, 20, (DISH / 2) * UNIT]}>
          <Turn profile={WELL} />
          <Matter of="glass" />
        </mesh>
      </CameraBounds>
      <CameraBounds exclude>
        {Arr.map(HALO, ({ radius, x }, step) => (
          <mesh
            key={radius}
            position={[x * UNIT, 0.002 * step, 0]}
            scale={radius * UNIT}
          >
            <Turn profile={HALO_DISC} />
            <Matter color={sugarTint} of="paint" opacity={0.1} />
          </mesh>
        ))}
      </CameraBounds>
      <group
        position={[CRYSTAL_X * UNIT, 0, 0]}
        rotation={[0, 1.2, 0]}
        scale={1.4}
      >
        <Body shape={crystalShape}>
          <Matter of="ice" />
        </Body>
      </group>
      <CameraBounds exclude>
        {Arr.map(lanes, (lane) => {
          const tint = lane.sensing ? sensingTint : mutantTint;
          return (
            <group key={lane.seed}>
              <instancedMesh
                args={[undefined, undefined, BEADS]}
                frustumCulled={false}
                ref={lane.beads}
              >
                <Turn profile={BEAD} />
                <Matter color={tint} of="plastic" opacity={0.75} />
              </instancedMesh>
              <group ref={lane.cell}>
                <Bacillus
                  long={CELL.long}
                  motor={lane.motor}
                  seed={lane.seed * 11}
                  thick={CELL.thick}
                  tint={tint}
                />
              </group>
            </group>
          );
        })}
      </CameraBounds>
    </group>
  );
}
