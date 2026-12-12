import { RoundedBox } from "@react-three/drei";
import { Sweep } from "@repo/design-system/components/three/form/part";
import { Matter } from "@repo/design-system/components/three/matter/material";
import {
  BAY,
  BOARD,
  deckBoards,
  TUBE,
  towerTubes,
} from "@repo/design-system/components/three/site/tower";
import { Array as Arr } from "effect";
import { useMemo } from "react";

/** A base plate under each standard: its side and its thickness, in metres. */
const PLATE = { side: 0.15, thick: 0.006 } as const;

/**
 * A one-bay scaffold tower of galvanised 48.3 mm tube standing on y = 0, its
 * -x, -z standard's foot on the origin: standards on steel base plates,
 * ledgers and transoms at each lift, a diagonal brace up two sides, a
 * working deck of pine scaffold boards whose surface is `deck` metres up
 * with a guard rail and a mid rail round it, open on +x where loads come
 * in, and a head ring over it that a hoist's arm rests on.
 *
 * @example
 * <Scaffold deck={5} />
 *
 * @param deck - How high the deck's walking surface is, in metres
 */
export function Scaffold({ deck }: { readonly deck: number }) {
  const tubes = useMemo(() => towerTubes(deck), [deck]);

  return (
    <group>
      {Arr.map(tubes, ([from, to]) => (
        <mesh
          castShadow
          key={`${Arr.join(Arr.map(from, String), ":")}:${Arr.join(Arr.map(to, String), ":")}`}
          receiveShadow
        >
          <Sweep ends="flat" path={[from, to]} radius={TUBE} />
          <Matter finish="cast" of="steel" />
        </mesh>
      ))}
      {Arr.map(
        [
          [0, 0],
          [BAY.wide, 0],
          [BAY.wide, BAY.deep],
          [0, BAY.deep],
        ] as const,
        ([x, z]) => (
          <RoundedBox
            args={[PLATE.side, PLATE.thick, PLATE.side]}
            castShadow
            key={`${x}:${z}`}
            position={[x, PLATE.thick / 2, z]}
            radius={0.002}
            receiveShadow
            smoothness={2}
          >
            <Matter finish="cast" of="steel" />
          </RoundedBox>
        )
      )}
      {Arr.map(deckBoards(), (z) => (
        <RoundedBox
          args={[BAY.wide + 0.2, BOARD.thick, BOARD.wide]}
          castShadow
          key={z}
          position={[BAY.wide / 2, deck - BOARD.thick / 2, z]}
          radius={0.006}
          receiveShadow
          smoothness={2}
        >
          <Matter of="beech" />
        </RoundedBox>
      ))}
    </group>
  );
}
