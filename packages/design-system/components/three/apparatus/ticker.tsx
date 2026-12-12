import { RoundedBox } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import { Sweep, Turn } from "@repo/design-system/components/three/form/part";
import { Matter } from "@repo/design-system/components/three/matter/material";
import { INSTRUMENT_COLORS } from "@repo/design-system/lib/material/instrument";
import { LABWARE_COLORS } from "@repo/design-system/lib/material/labware";
import { Array as Arr } from "effect";
import { useRef } from "react";
import type { Group, InstancedMesh } from "three";
import { Matrix4 } from "three";

/**
 * A school ticker timer at real size, in metres, standing on its base with
 * its origin under the point where the striker hits the tape: the tape runs
 * along +x through it at `slot` above its base, and the carbon disc sits on
 * the tape over the striker.
 */
export const TICKER = {
  /** Half the length of the case along the tape, behind and ahead of the striker. */
  behind: 0.075,
  ahead: 0.035,
  /** How tall the case stands, and how deep it is across the tape. */
  deep: 0.07,
  tall: 0.05,
  /** How high above the base the tape runs through the guides. */
  slot: 0.022,
  /** How wide the paper tape is. */
  tape: 0.018,
} as const;

/** The carbon disc over the striker: its radius, how thick it is, and the pin it turns on. */
const DISC = [
  [0.0006, 0],
  [0.0145, 0],
  [0.015, 0.0006],
  [0.0145, 0.0012],
  [0.0006, 0.0012],
] as const;
const PIN = [
  [0.0018, 0],
  [0.0018, 0.006],
  [0.0028, 0.0068],
  [0, 0.0072],
] as const;

/** A 4 mm binding post: its insulated shroud and its knurled nut, turned about their axis. */
const SHROUD = [
  [0.0062, 0],
  [0.0055, 0.006],
  [0.0034, 0.0072],
  [0, 0.0072],
] as const;
const NUT = [
  [0.0045, 0],
  [0.0045, 0.005],
  [0.0034, 0.006],
  [0, 0.006],
] as const;

/** The steel reed of the striker: from its clamp at the back of the case to its hammer over the disc. */
const REED = [
  [-0.055, 0, 0],
  [-0.012, 0, 0],
  [0, -0.0015, 0],
] as const;

/** How far the reed's hammer swings at full beat, in radians about its clamp. */
const SWING = 0.05;

/** How far one dot of carbon reaches, and how deep the paper is. */
const DOT = [
  [0.0017, 0],
  [0, 0],
] as const;
const PAPER = 0.000_25;

/** The tape as a ribbon one metre long, which each frame stretches to the length it has. */
const RIBBON = [
  [0, 0, 0],
  [1, 0, 0],
] as const;

/**
 * The guide at each end of the case that holds the tape flat on the
 * striker's anvil: a bent steel bridge over the slot.
 */
function Guide({ at }: { readonly at: number }) {
  return (
    <RoundedBox
      args={[0.012, 0.004, TICKER.tape + 0.012]}
      castShadow
      position={[at, TICKER.slot + 0.004, 0]}
      radius={0.0012}
      receiveShadow
      smoothness={2}
    >
      <Matter finish="polished" of="steel" />
    </RoundedBox>
  );
}

/** One 4 mm binding post for the timer's low-voltage supply. */
function Post({
  color,
  place,
}: {
  readonly color: string;
  readonly place: readonly [number, number, number];
}) {
  return (
    <group position={place}>
      <mesh castShadow>
        <Turn profile={SHROUD} />
        <Matter color={color} of="plastic" />
      </mesh>
      <mesh castShadow position={[0, 0.0072, 0]}>
        <Turn profile={NUT} />
        <Matter finish="machined" of="nickel" />
      </mesh>
    </group>
  );
}

/**
 * A ticker timer as a school lab has it: a blue-grey enamelled case on a
 * black base, a steel reed that an alternating current makes strike 50
 * times a second, the carbon disc it strikes through onto the paper tape
 * beneath, the two guides that hold the tape flat, and the red and black
 * posts of its supply. The reed beats while `beat` says the timer runs.
 *
 * @param beat - Getter for how far the reed has swung now, from -1 to 1
 */
export function TickerTimer({ beat }: { readonly beat: () => number }) {
  const reed = useRef<Group>(null);
  const length = TICKER.behind + TICKER.ahead;
  const middle = (TICKER.ahead - TICKER.behind) / 2;

  useFrame(() => {
    reed.current?.rotation.set(0, 0, beat() * SWING);
  });

  return (
    <group>
      <RoundedBox
        args={[length + 0.012, 0.008, TICKER.deep + 0.012]}
        castShadow
        position={[middle, 0.004, 0]}
        radius={0.003}
        receiveShadow
        smoothness={3}
      >
        <Matter color={LABWARE_COLORS.bezel} of="plastic" />
      </RoundedBox>
      <RoundedBox
        args={[TICKER.behind - 0.02, TICKER.tall - 0.008, TICKER.deep]}
        castShadow
        position={[-(TICKER.behind + 0.02) / 2, TICKER.tall / 2 + 0.004, 0]}
        radius={0.005}
        receiveShadow
        smoothness={3}
      >
        <Matter color={INSTRUMENT_COLORS.enamel} of="enamel" />
      </RoundedBox>
      <RoundedBox
        args={[length, 0.006, TICKER.deep]}
        castShadow
        position={[middle, TICKER.slot - 0.003, 0]}
        radius={0.002}
        receiveShadow
        smoothness={2}
      >
        <Matter color={INSTRUMENT_COLORS.enamel} of="enamel" />
      </RoundedBox>
      <Guide at={-0.018} />
      <Guide at={TICKER.ahead - 0.008} />
      <group position={[0, TICKER.slot + PAPER, 0]}>
        <mesh castShadow receiveShadow>
          <Turn profile={DISC} />
          <Matter color={INSTRUMENT_COLORS.graphite} of="paper" />
        </mesh>
        <mesh castShadow position={[0, 0.0012, 0]}>
          <Turn profile={PIN} />
          <Matter finish="polished" of="brass" />
        </mesh>
      </group>
      <group position={[-0.002, TICKER.slot + 0.009, -0.016]} ref={reed}>
        <mesh castShadow>
          <Sweep flat={[0.08, [0, 1, 0]]} path={REED} radius={0.004} />
          <Matter finish="polished" of="steel" />
        </mesh>
      </group>
      {Arr.map(
        [
          [LABWARE_COLORS.leadRed, -0.06],
          [LABWARE_COLORS.leadBlack, -0.035],
        ] as const,
        ([color, at]) => (
          <Post
            color={color}
            key={at}
            place={[at, TICKER.tall + 0.004, TICKER.deep / 2 - 0.016]}
          />
        )
      )}
    </group>
  );
}

/**
 * The paper tape a ticker timer prints on, lying along +x from the striker
 * to wherever it is pulled, with every carbon dot printed so far. Each frame
 * it reads how long it is and where its dots are, and moves nothing but its
 * own matrices.
 *
 * @param count - The most dots the tape will ever carry
 * @param length - Getter for how far the tape reaches past the striker now
 * @param dots - Getter for how many dots are printed now
 * @param dotAt - Getter for how far past the striker dot `index` lies now
 */
export function TickerTape({
  count,
  dotAt,
  dots,
  length,
}: {
  readonly count: number;
  readonly dotAt: (index: number) => number;
  readonly dots: () => number;
  readonly length: () => number;
}) {
  const strip = useRef<Group>(null);
  const marks = useRef<InstancedMesh>(null);
  const spot = useRef(new Matrix4());

  useFrame(() => {
    strip.current?.scale.set(Math.max(length(), 1e-4), 1, 1);
    const mesh = marks.current;
    if (mesh === null) {
      return;
    }
    const shown = Math.min(count, dots());
    for (let index = 0; index < shown; index += 1) {
      mesh.setMatrixAt(index, spot.current.makeTranslation(dotAt(index), 0, 0));
    }
    mesh.count = shown;
    mesh.instanceMatrix.needsUpdate = true;
  });

  return (
    <group position={[0, TICKER.slot, 0]}>
      <group ref={strip}>
        <mesh castShadow receiveShadow>
          <Sweep
            flat={[PAPER / TICKER.tape, [0, 1, 0]]}
            path={RIBBON}
            radius={TICKER.tape / 2}
          />
          <Matter color={INSTRUMENT_COLORS.paper} of="paper" />
        </mesh>
      </group>
      <instancedMesh
        args={[undefined, undefined, count]}
        frustumCulled={false}
        position={[0, PAPER + 0.000_05, 0]}
        ref={marks}
      >
        <Turn profile={DOT} />
        <Matter color={INSTRUMENT_COLORS.graphite} of="paint" />
      </instancedMesh>
    </group>
  );
}
