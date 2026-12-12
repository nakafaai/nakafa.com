import { Boil } from "@repo/design-system/components/three/apparatus/boil";
import {
  BASE,
  boreAt,
  COLLAR,
  FLOOR,
  HANDLE,
  HINGE,
  LID,
  levelOf,
  RIM,
  SLEEVE,
  WALL,
  waterOf,
} from "@repo/design-system/components/three/apparatus/jug";
import {
  Borosilicate,
  Liquid,
} from "@repo/design-system/components/three/apparatus/vessel";
import { Plume } from "@repo/design-system/components/three/energy/plume";
import { Sweep, Turn } from "@repo/design-system/components/three/form/part";
import { Matter } from "@repo/design-system/components/three/matter/material";
import { graduationSheet } from "@repo/design-system/components/three/print/graduation";
import { PrintSleeve } from "@repo/design-system/components/three/print/layer";
import { usePrintNumber } from "@repo/design-system/components/three/print/number";
import { KITCHEN_COLORS } from "@repo/design-system/lib/material/kitchen";
import { LABWARE_COLORS } from "@repo/design-system/lib/material/labware";
import { useMemo } from "react";

/** The plate that is the water's floor, as radius and height. */
const PLATE = [
  [0, 0.055],
  [0.0579, 0.055],
  [0.0579, FLOOR],
  [0, FLOOR],
] as const;

/** The ring of blue light round the collar that shows the element is on. */
const PILOT = [
  [0.0649, 0.031],
  [0.0651, 0.032],
  [0.0651, 0.035],
  [0.0649, 0.036],
] as const;

/** The litres the jug's scale is printed for, from half a litre to its 1.5 L mark. */
const MARKS = { from: 0.5, major: 0.5, minor: 0.25, to: 1.5 } as const;

/** How far the water rises for each litre, between the scale's first and last marks. */
const MARK_RISE =
  (levelOf(MARKS.to) - levelOf(MARKS.from)) / (MARKS.to - MARKS.from);

/** The jug's printed volume scale, in litres, on the glass toward the eye. */
function JugScale() {
  const format = usePrintNumber();
  const sheet = useMemo(
    () =>
      graduationSheet(
        {
          caption: "L",
          ink: LABWARE_COLORS.dialInk,
          rise: MARK_RISE,
          scale: MARKS,
          size: 0.008,
        },
        format
      ),
    [format]
  );
  const middle = (MARKS.from + MARKS.to) / 2;

  return (
    <group position={[0, levelOf(middle), 0]}>
      <PrintSleeve
        radius={boreAt(levelOf(middle)) + WALL}
        sheet={sheet}
        stock="enamel"
      />
    </group>
  );
}

/**
 * A 1.7 L glass jug kettle on its power base, standing on y = 0 at its real
 * size: a gloss black base and collar, a borosilicate sleeve with its
 * pouring spout toward +x, a steel heating plate for its floor, a handle on
 * -x and its lid thrown open over the handle so a thermometer can reach the
 * water, and a scale of litres printed on its glass. It holds `mass`
 * kilograms of water, which bubbles as it nears its
 * boil and steams at the boil. While the element is `on` a ring of blue
 * light glows round the collar.
 *
 * @example
 * <Kettle boil={() => 0.4} mass={1} on />
 *
 * @param boil - How near the water is to its boil now, from 0 to 1
 * @param mass - The water in the jug, in kilograms
 * @param on - Whether the element is heating
 */
export function Kettle({
  boil,
  mass,
  on,
}: {
  readonly boil: () => number;
  readonly mass: number;
  readonly on: boolean;
}) {
  const level = levelOf(mass);

  return (
    <group>
      <mesh castShadow receiveShadow>
        <Turn profile={BASE} />
        <Matter color={KITCHEN_COLORS.moulding} of="plastic" />
      </mesh>
      <mesh castShadow receiveShadow>
        <Turn profile={COLLAR} />
        <Matter color={KITCHEN_COLORS.moulding} of="plastic" />
      </mesh>
      <mesh>
        <Turn profile={PILOT} />
        <Matter color={KITCHEN_COLORS.pilot} glow={on ? 1.6 : 0} of="light" />
      </mesh>
      <mesh receiveShadow>
        <Turn profile={PLATE} />
        <Matter finish="brushed" of="steel" />
      </mesh>
      <Liquid
        color={KITCHEN_COLORS.water}
        outline={waterOf(mass)}
        strength={2}
        width={boreAt(FLOOR) * 2}
      />
      <group position={[0, FLOOR, 0]}>
        <Boil depth={level - FLOOR} radius={boreAt(FLOOR)} share={boil} />
      </group>
      <mesh castShadow renderOrder={3}>
        <Turn profile={SLEEVE} spout wall={[WALL, WALL]} />
        <Borosilicate />
      </mesh>
      <JugScale />
      <mesh castShadow>
        <Sweep ends="round" path={HANDLE} radius={0.0115} />
        <Matter color={KITCHEN_COLORS.moulding} of="plastic" />
      </mesh>
      <group position={HINGE.at} rotation={[0, 0, HINGE.open]}>
        <mesh castShadow position={[-HINGE.at[0], 0, 0]}>
          <Turn profile={LID} />
          <Matter color={KITCHEN_COLORS.moulding} of="plastic" />
        </mesh>
      </group>
      <group position={[0.012, RIM, 0]}>
        <Plume
          color={KITCHEN_COLORS.steam}
          density={() => Math.max(boil() - 0.9, 0) * 5}
          drift={0.04}
          height={0.26}
          life={2.6}
          mouth={0.05}
          top={0.16}
        />
      </group>
    </group>
  );
}
