import { useFrame, useThree } from "@react-three/fiber";
import type { Shirt } from "@repo/design-system/components/contents/biology/epidemic/crowd";
import {
  shirtOf,
  spreadTo,
  startCrowd,
} from "@repo/design-system/components/contents/biology/epidemic/crowd";
import {
  FRONTAGE,
  rowForms,
} from "@repo/design-system/components/contents/biology/epidemic/houses";
import {
  leftBody,
  leftShirt,
  maskForms,
  rightBody,
  rightShirt,
} from "@repo/design-system/components/contents/biology/epidemic/people";
import type {
  Day,
  Measures,
} from "@repo/design-system/components/contents/biology/epidemic/spread";
import {
  SQUARE,
  walk,
} from "@repo/design-system/components/contents/biology/epidemic/spread";
import { useSimulationClock } from "@repo/design-system/components/contents/simulation/clock";
import { CameraControls } from "@repo/design-system/components/three/camera/controls";
import { CameraBounds } from "@repo/design-system/components/three/camera/framing";
import { Tree } from "@repo/design-system/components/three/flora/tree";
import { Turn } from "@repo/design-system/components/three/form/part";
import { Matter } from "@repo/design-system/components/three/matter/material";
import { Body } from "@repo/design-system/components/three/organism/body";
import { Herd } from "@repo/design-system/components/three/organism/herd";
import { Skin } from "@repo/design-system/components/three/organism/skin";
import {
  Band,
  useBand,
  useWay,
} from "@repo/design-system/components/three/stage/pavement";
import { SurfaceMaterial } from "@repo/design-system/components/three/surface/material";
import {
  useVisualReset,
  useVisualStop,
} from "@repo/design-system/components/visual/card";
import { ECOLOGY_COLORS } from "@repo/design-system/lib/material/ecology";
import { ROAD_COLORS } from "@repo/design-system/lib/material/road";
import { TOWN_COLORS } from "@repo/design-system/lib/material/town";
import { Array as Arr } from "effect";
import { useEffect, useRef, useState } from "react";
import type { InstancedMesh } from "three";
import { Color, Object3D } from "three";

/** The outbreak the card follows, in days, and how long the square rests after it. */
const DAYS = 120;
const REST_DAYS = 16;

/** Played, eight days pass each second, and people walk four times faster than life. */
const DAYS_PER_SECOND = 8;
const WALK_LAPSE = 4;

/** The eaves of the three-storey shophouses, in metres above the street. */
const EAVES = 10;

/** How far a person walks in one step, in metres: a stride flips at each. */
const STEP = 0.75;

/** The middle of the square, the paving's two long edges and its granite border. */
const AXIS = [
  [-SQUARE.width / 2, 0],
  [SQUARE.width / 2, 0],
] as const;
const BORDER = [
  [-SQUARE.width / 2, -SQUARE.depth / 2],
  [SQUARE.width / 2, -SQUARE.depth / 2],
  [SQUARE.width / 2, SQUARE.depth / 2],
  [-SQUARE.width / 2, SQUARE.depth / 2],
] as const;

/**
 * The shade trees on the pavements round the square, in metres from the
 * fountain: a row between its far edge and the street and two at each
 * end, all clear of the paving, so no one walks through a trunk and none
 * hides the square from the camera.
 */
const TREES = [
  [-21, -22.2],
  [-1, -22.3],
  [19, -22.2],
  [-32, -9],
  [-32, 8],
  [32, -8],
  [32, 9],
] as const;

/**
 * The street that runs round the square, 7 m wide, in front of the
 * shophouses on the far side: its middle line as a closed loop.
 */
const STREET = [
  [-37, FRONTAGE + 4.5],
  [37, FRONTAGE + 4.5],
  [37, 27],
  [-37, 27],
] as const;

/** The fountain's limestone basin, its rim 4.6 m from its centre and 55 cm high. */
const BASIN = [
  [0, 0],
  [SQUARE.fountain, 0],
  [SQUARE.fountain, 0.55],
] as const;

/** The pedestal in the basin and the bowl it holds up. */
const PEDESTAL = [
  [0, 0],
  [0.6, 0],
  [0.42, 0.2],
  [0.34, 1.1],
  [0.5, 1.25],
  [1.3, 1.45],
  [1.35, 1.6],
  [1.22, 1.6],
  [1.12, 1.48],
  [0, 1.42],
] as const;

/** A flat disc one unit across, facing up. */
const DISC = [
  [1, 0],
  [0, 0],
] as const;

/** Shows the first `count` people of a herd, with the matrices and colours written this frame. */
function showHerd(herd: InstancedMesh | null, count: number) {
  if (herd === null) {
    return;
  }
  herd.count = count;
  herd.instanceMatrix.needsUpdate = true;
  if (herd.instanceColor !== null) {
    herd.instanceColor.needsUpdate = true;
  }
}

/**
 * Whether person `index` of `people` wears a mask when `masked` of them do.
 * Stepping through the crowd 37 at a time spreads the masks evenly over
 * those at home, those out and the vaccinated.
 */
function wearsMask(index: number, people: number, masked: number) {
  return (index * 37) % people < masked;
}

/**
 * The square on the first day of an outbreak: the crowd, the measures and
 * the outbreak it follows, the last day it reported, and how far each
 * person has walked in strides, which picks the leg they step with.
 */
function openSquare(
  measures: Measures,
  outbreak: readonly Day[],
  people: number
) {
  return {
    crowd: startCrowd(measures, people),
    measures,
    outbreak,
    reported: -1,
    strides: new Float32Array(people),
  };
}

/**
 * Moves the square on by `seconds` to `today`: the virus spreads as the
 * outbreak says, and everyone out walks on at the walking time-lapse.
 */
function passTime(
  square: ReturnType<typeof openSquare>,
  seconds: number,
  today: number
) {
  const sample = square.outbreak[Math.floor(today)];
  const people = square.strides.length;
  const spread =
    sample === undefined
      ? square.crowd
      : spreadTo(square.crowd, sample, people);
  const salt = Math.floor(today * 10);
  square.crowd = {
    ...spread,
    walkers: Arr.map(spread.walkers, (walker, index) =>
      walk(walker, seconds * WALK_LAPSE, index + salt)
    ),
  };
  for (let index = 0; index < people; index += 1) {
    square.strides[index] =
      (square.strides[index] ?? 0) +
      (seconds * WALK_LAPSE * SQUARE.speed) / STEP;
  }
}

/**
 * Writes where everyone out in the square stands: each person goes to the
 * herds of the leg they step with, their shirt tinted by their state, and a
 * mask on those who wear one. Returns how many step with each leg and how
 * many masks show.
 */
function placeCrowd(
  square: ReturnType<typeof openSquare>,
  herds: Readonly<{
    bodies: readonly [InstancedMesh | null, InstancedMesh | null];
    masks: InstancedMesh | null;
    shirts: readonly [InstancedMesh | null, InstancedMesh | null];
  }>,
  tints: Readonly<Record<Shirt, Color>>,
  masked: number,
  place: Object3D
) {
  const shown = [0, 0];
  let masks = 0;
  const people = square.strides.length;
  for (let index = 0; index < people; index += 1) {
    const walker = square.crowd.walkers[index];
    if (walker === undefined || walker.home) {
      continue;
    }
    const leg = Math.floor(square.strides[index] ?? 0) % 2 === 0 ? 0 : 1;
    const at = shown[leg] ?? 0;
    shown[leg] = at + 1;
    place.position.set(walker.x, 0, walker.y);
    place.rotation.set(0, -walker.heading, 0);
    place.updateMatrix();
    herds.shirts[leg]?.setMatrixAt(at, place.matrix);
    herds.shirts[leg]?.setColorAt(at, tints[shirtOf(square.crowd, index)]);
    herds.bodies[leg]?.setMatrixAt(at, place.matrix);
    if (wearsMask(index, people, masked)) {
      herds.masks?.setMatrixAt(masks, place.matrix);
      masks += 1;
    }
  }
  return { left: shown[0] ?? 0, masks, right: shown[1] ?? 0 };
}

/**
 * The town square with its people while a virus spreads: a 60 m by 40 m
 * plaza of sandstone pavers inside a granite kerb with a limestone
 * fountain in its middle, shade trees on the pavements round it, a street
 * all the way round and a terrace of shophouses across it, and the people
 * strolling across the square in shirts the colour of their state. The outbreak follows the
 * SIR curves of `outbreak` day by day; the people nearest a case catch it
 * until the share infected matches, and the longest infected recover first.
 * Played, eight days pass a second, the square rests after day 120 and
 * starts again; it reports each new day to the card.
 */
export function TownSquare({
  colors,
  masked,
  measures,
  onDay,
  outbreak,
  people,
}: {
  readonly colors: Readonly<Record<Shirt, string>>;
  readonly masked: number;
  readonly measures: Measures;
  readonly onDay: (day: number) => void;
  readonly outbreak: readonly Day[];
  readonly people: number;
}) {
  const invalidate = useThree((three) => three.invalidate);
  const { advance, time } = useSimulationClock(0);
  const [square] = useState(() => ({
    now: openSquare(measures, outbreak, people),
  }));
  const shirts = [
    useRef<InstancedMesh>(null),
    useRef<InstancedMesh>(null),
  ] as const;
  const bodies = [
    useRef<InstancedMesh>(null),
    useRef<InstancedMesh>(null),
  ] as const;
  const masks = useRef<InstancedMesh>(null);
  const place = useRef(new Object3D());
  const [tints] = useState(() => ({
    immune: new Color(colors.immune),
    infected: new Color(colors.infected),
    recovered: new Color(colors.recovered),
    susceptible: new Color(colors.susceptible),
  }));
  const plaza = useBand(
    useWay(AXIS, false),
    false,
    -SQUARE.depth / 2,
    SQUARE.depth / 2
  );
  const border = useBand(useWay(BORDER, true), true, -0.35, 0.35);
  const street = useBand(useWay(STREET, true), true, -3.5, 3.5);

  const restart = () => {
    square.now = openSquare(measures, outbreak, people);
    invalidate();
  };
  useVisualStop(restart);
  useVisualReset(restart);
  // Each render asks for a frame, so new measures show while the card rests.
  useEffect(() => {
    invalidate();
  });

  useFrame((_, delta) => {
    const before = time.current;
    const now = advance(delta);
    const changed =
      square.now.measures !== measures || square.now.outbreak !== outbreak;
    if (changed || now * DAYS_PER_SECOND > DAYS + REST_DAYS) {
      square.now = openSquare(measures, outbreak, people);
      time.current = 0;
    }
    const seconds = Math.max(0, time.current - before);
    const today = Math.min(DAYS, time.current * DAYS_PER_SECOND);
    if (seconds > 0) {
      passTime(square.now, seconds, today);
    }
    const shown = placeCrowd(
      square.now,
      {
        bodies: [bodies[0].current, bodies[1].current],
        masks: masks.current,
        shirts: [shirts[0].current, shirts[1].current],
      },
      tints,
      masked,
      place.current
    );
    showHerd(shirts[0].current, shown.left);
    showHerd(shirts[1].current, shown.right);
    showHerd(bodies[0].current, shown.left);
    showHerd(bodies[1].current, shown.right);
    showHerd(masks.current, shown.masks);
    const day = Math.floor(today);
    if (day !== square.now.reported) {
      square.now.reported = day;
      onDay(day);
    }
  });

  return (
    <group>
      <CameraControls
        cameraPosition={[0, 46, 44]}
        cameraTarget={[0, 0, 1]}
        fov={38}
        framing="content"
        maxDistance={140}
        minDistance={12}
      />
      {/* The fit holds the square and the shophouse fronts behind it, up to
          their eaves, so a tall card shows the town and not empty road. */}
      <CameraBounds
        bounds={{
          x: { max: SQUARE.width / 2, min: -SQUARE.width / 2 },
          y: { max: EAVES, min: 0 },
          z: { max: SQUARE.depth / 2, min: FRONTAGE },
        }}
      >
        <group />
      </CameraBounds>
      <CameraBounds exclude>
        <Band geometry={plaza} layer={1}>
          <SurfaceMaterial
            color={TOWN_COLORS.sandstone}
            repeat={[30, 20]}
            roughness={0.9}
            surface="stone"
          />
        </Band>
        <Band geometry={border} layer={2}>
          <SurfaceMaterial
            color={ECOLOGY_COLORS.granite}
            repeat={[100, 1]}
            roughness={0.7}
            surface="stone"
          />
        </Band>
        <Band geometry={street} layer={1}>
          <SurfaceMaterial
            color={ROAD_COLORS.asphalt}
            repeat={[60, 2]}
            roughness={0.85}
            surface="asphalt"
          />
        </Band>
        <Body shape={rowForms}>
          <Skin
            bump={0.3}
            repeat={[12, 4]}
            roughness={0.9}
            surface="concrete"
          />
        </Body>
        <mesh castShadow receiveShadow>
          <Turn profile={BASIN} wall={0.35} />
          <SurfaceMaterial
            color={TOWN_COLORS.fountainStone}
            repeat={[8, 1]}
            roughness={0.65}
            surface="stone"
          />
        </mesh>
        <mesh position={[0, 0.4, 0]} scale={SQUARE.fountain - 0.36}>
          <Turn profile={DISC} />
          <Matter
            color={TOWN_COLORS.fountainWater}
            of="liquid"
            opacity={0.92}
          />
        </mesh>
        <mesh castShadow receiveShadow>
          <Turn profile={PEDESTAL} />
          <SurfaceMaterial
            color={TOWN_COLORS.fountainStone}
            repeat={[4, 2]}
            roughness={0.6}
            surface="stone"
          />
        </mesh>
        <mesh position={[0, 1.54, 0]} scale={1.16}>
          <Turn profile={DISC} />
          <Matter
            color={TOWN_COLORS.fountainWater}
            of="liquid"
            opacity={0.92}
          />
        </mesh>
        {Arr.map(TREES, ([x, z], index) => (
          <group
            key={`${x}-${z}`}
            position={[x, 0, z]}
            scale={6.5 + index * 0.25}
          >
            <Tree habit="broadleaf" seed={31 + index} />
          </group>
        ))}
        <Herd count={people} mesh={shirts[0]} shape={leftShirt} tinted>
          <Skin bump={0.5} repeat={[4, 4]} roughness={0.9} surface="cloth" />
        </Herd>
        <Herd count={people} mesh={shirts[1]} shape={rightShirt} tinted>
          <Skin bump={0.5} repeat={[4, 4]} roughness={0.9} surface="cloth" />
        </Herd>
        <Herd count={people} mesh={bodies[0]} shape={leftBody}>
          <Skin bump={0.4} repeat={[4, 6]} roughness={0.85} surface="cloth" />
        </Herd>
        <Herd count={people} mesh={bodies[1]} shape={rightBody}>
          <Skin bump={0.4} repeat={[4, 6]} roughness={0.85} surface="cloth" />
        </Herd>
        <Herd count={people} mesh={masks} shape={maskForms}>
          <Skin bump={0.3} repeat={[2, 2]} roughness={0.9} surface="cloth" />
        </Herd>
      </CameraBounds>
    </group>
  );
}
