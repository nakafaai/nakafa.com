import { RoundedBox } from "@react-three/drei";
import { Sweep, Turn } from "@repo/design-system/components/three/form/part";
import { Matter } from "@repo/design-system/components/three/matter/material";
import { STATION_COLORS } from "@repo/design-system/lib/material/station";
import { Array as Arr } from "effect";
import type { ReactNode } from "react";

/** A place or a size in metres. */
type Triple = readonly [number, number, number];

/**
 * A commuter carriage at real size, in metres, facing +x with its origin on
 * the rail head under its middle: 20 m over its ends, 2.9 m wide, the floor
 * 1.15 m over the rails, on metre gauge (1,067 mm) with wheels of 0.43 m
 * radius, and a band of windows from 2.0 m to 2.95 m.
 */
export const CARRIAGE = {
  eaves: 3.45,
  floor: 1.15,
  gauge: 1.067,
  half: 1.45,
  head: 2.95,
  length: 20,
  sill: 2,
  wheel: 0.43,
} as const;

/** The colours of the carriage, as a camera sees them in daylight. */
const COLORS = {
  cooler: STATION_COLORS.cooler,
  doorGlass: STATION_COLORS.doorGlass,
  floor: STATION_COLORS.floor,
  frame: STATION_COLORS.underframe,
  roof: STATION_COLORS.roof,
  seat: STATION_COLORS.seat,
  stripe: STATION_COLORS.stripe,
} as const;

/** How much of itself the glazing shows: little, so the passengers inside read through it in daylight. */
const GLAZING = 0.1;

/** Where the doors stand along each side, and how wide each is. */
const DOORS = [-7.6, -2.6, 2.6, 7.6] as const;
const DOOR = 1.3;

/** Where the window pillars stand between the doors and at the ends. */
const PILLARS = [-9.6, -5.1, 0, 5.1, 9.6] as const;

/** Where the bogies stand under the body, and their axles either side of each. */
const BOGIES = [-6.9, 6.9] as const;
const AXLE = 1.05;

/** The longitudinal benches between the doors along each side: their middles and lengths. */
const BENCHES = [
  { at: -5.1, long: 3.4 },
  { at: 0, long: 3.6 },
  { at: 5.1, long: 3.4 },
] as const;

/** A wheel's tread and flange, turned about the axle. */
const WHEEL = [
  [0, -0.065],
  [CARRIAGE.wheel, -0.065],
  [CARRIAGE.wheel, 0.04],
  [CARRIAGE.wheel + 0.03, 0.05],
  [CARRIAGE.wheel + 0.03, 0.065],
  [0, 0.065],
] as const;

/** One panel of the body: a box with its edges rounded a little. */
function Panel({
  children,
  place,
  size,
  round = 0.02,
}: {
  readonly children: ReactNode;
  readonly place: Triple;
  readonly round?: number;
  readonly size: Triple;
}) {
  return (
    <RoundedBox
      args={[size[0], size[1], size[2]]}
      castShadow
      position={place}
      radius={round}
      receiveShadow
      smoothness={2}
    >
      {children}
    </RoundedBox>
  );
}

/** Stainless steel, as the carriage's body is built. */
function Steel() {
  return <Matter finish="brushed" of="steel" />;
}

/** One side of the body, at `side` across: panels under and over the windows, the glazing, the pillars, the doors and the stripe. */
function Side({ side }: { readonly side: 1 | -1 }) {
  const z = side * (CARRIAGE.half - 0.03);
  const band = CARRIAGE.head - CARRIAGE.sill;
  return (
    <group>
      <Panel
        place={[0, (CARRIAGE.floor - 0.1 + CARRIAGE.sill) / 2, z]}
        size={[CARRIAGE.length, CARRIAGE.sill - CARRIAGE.floor + 0.1, 0.06]}
      >
        <Steel />
      </Panel>
      <Panel
        place={[0, (CARRIAGE.head + CARRIAGE.eaves) / 2, z]}
        size={[CARRIAGE.length, CARRIAGE.eaves - CARRIAGE.head, 0.06]}
      >
        <Steel />
      </Panel>
      <Panel
        place={[0, CARRIAGE.sill + band / 2, z - side * 0.01]}
        round={0.004}
        size={[CARRIAGE.length - 0.2, band, 0.012]}
      >
        <Matter of="glass" opacity={GLAZING} />
      </Panel>
      {Arr.map(PILLARS, (at) => (
        <Panel
          key={at}
          place={[at, CARRIAGE.sill + band / 2, z]}
          size={[0.14, band, 0.07]}
        >
          <Steel />
        </Panel>
      ))}
      {Arr.map(DOORS, (at) => (
        <group key={at}>
          <Panel
            place={[
              at,
              (CARRIAGE.floor + CARRIAGE.head + 0.05) / 2,
              z + side * 0.02,
            ]}
            size={[DOOR, CARRIAGE.head + 0.05 - CARRIAGE.floor, 0.05]}
          >
            <Matter finish="machined" of="steel" />
          </Panel>
          <Panel
            place={[at, CARRIAGE.sill + band / 2, z + side * 0.05]}
            round={0.004}
            size={[DOOR - 0.36, band - 0.2, 0.01]}
          >
            <Matter color={COLORS.doorGlass} of="lacquer" />
          </Panel>
        </group>
      ))}
      <Panel
        place={[0, CARRIAGE.sill - 0.08, z + side * 0.02]}
        round={0.01}
        size={[CARRIAGE.length, 0.1, 0.05]}
      >
        <Matter color={COLORS.stripe} of="enamel" />
      </Panel>
    </group>
  );
}

/**
 * A commuter carriage at real size, in metres, as `CARRIAGE` measures it:
 * a stainless body with a pink stripe under a band of windows, four sliding
 * doors a side, a rounded roof with two air conditioners, the underframe
 * on two bogies of four wheels each, and inside, a floor and long benches
 * down both sides, seen through the glass.
 */
export function Carriage() {
  return (
    <group>
      <Panel
        place={[0, CARRIAGE.floor - 0.2, 0]}
        size={[CARRIAGE.length - 0.6, 0.36, 2.5]}
      >
        <Matter color={COLORS.frame} of="paint" />
      </Panel>
      {Arr.map(BOGIES, (bogie) => (
        <group key={bogie} position={[bogie, 0, 0]}>
          <Panel place={[0, 0.62, 0]} size={[2.7, 0.3, 2]}>
            <Matter color={COLORS.frame} of="paint" />
          </Panel>
          {Arr.flatMap([-AXLE, AXLE], (axle) =>
            Arr.map([1, -1] as const, (side) => (
              <mesh
                castShadow
                key={`${axle}:${side}`}
                position={[axle, CARRIAGE.wheel, (side * CARRIAGE.gauge) / 2]}
                rotation={[Math.PI / 2, 0, 0]}
                scale={[1, side, 1]}
              >
                <Turn profile={WHEEL} />
                <Matter finish="machined" of="steel" />
              </mesh>
            ))
          )}
          {Arr.map([-AXLE, AXLE], (axle) => (
            <mesh castShadow key={axle}>
              <Sweep
                path={[
                  [axle, CARRIAGE.wheel, -CARRIAGE.gauge / 2 - 0.1],
                  [axle, CARRIAGE.wheel, CARRIAGE.gauge / 2 + 0.1],
                ]}
                radius={0.07}
              />
              <Matter finish="machined" of="steel" />
            </mesh>
          ))}
        </group>
      ))}
      <Side side={1} />
      <Side side={-1} />
      {Arr.map([1, -1] as const, (end) => (
        <Panel
          key={end}
          place={[
            (end * (CARRIAGE.length - 0.08)) / 2,
            (CARRIAGE.floor + CARRIAGE.eaves) / 2,
            0,
          ]}
          size={[0.08, CARRIAGE.eaves - CARRIAGE.floor, 2 * CARRIAGE.half]}
        >
          <Steel />
        </Panel>
      ))}
      <Panel
        place={[0, CARRIAGE.eaves + 0.1, 0]}
        round={0.12}
        size={[CARRIAGE.length + 0.05, 0.3, 2 * CARRIAGE.half + 0.04]}
      >
        <Matter color={COLORS.roof} of="paint" />
      </Panel>
      {Arr.map([-5, 5], (at) => (
        <Panel
          key={at}
          place={[at, CARRIAGE.eaves + 0.38, 0]}
          round={0.06}
          size={[2.6, 0.32, 1.7]}
        >
          <Matter color={COLORS.cooler} of="paint" />
        </Panel>
      ))}
      <Panel
        place={[0, CARRIAGE.floor - 0.02, 0]}
        round={0.01}
        size={[CARRIAGE.length - 0.2, 0.04, 2 * CARRIAGE.half - 0.12]}
      >
        <Matter color={COLORS.floor} of="rubber" />
      </Panel>
      {Arr.flatMap(BENCHES, (bench) =>
        Arr.map([1, -1] as const, (side) => (
          <group key={`${bench.at}:${side}`}>
            <Panel
              place={[bench.at, CARRIAGE.floor + 0.42, side * 1.12]}
              round={0.05}
              size={[bench.long, 0.12, 0.45]}
            >
              <Matter color={COLORS.seat} of="cloth" />
            </Panel>
            <Panel
              place={[bench.at, CARRIAGE.floor + 0.75, side * 1.33]}
              round={0.05}
              size={[bench.long, 0.55, 0.1]}
            >
              <Matter color={COLORS.seat} of="cloth" />
            </Panel>
          </group>
        ))
      )}
    </group>
  );
}
