import { useFrame } from "@react-three/fiber";
import {
  BORE,
  BULB,
  markAt,
  RISE,
  ROD,
  SCALE,
  STEM,
  spiritAt,
} from "@repo/design-system/components/three/apparatus/spirit";
import { Borosilicate } from "@repo/design-system/components/three/apparatus/vessel";
import { Turn } from "@repo/design-system/components/three/form/part";
import { Matter } from "@repo/design-system/components/three/matter/material";
import { graduationSheet } from "@repo/design-system/components/three/print/graduation";
import { PrintSleeve } from "@repo/design-system/components/three/print/layer";
import { usePrintNumber } from "@repo/design-system/components/three/print/number";
import { APPARATUS_COLORS } from "@repo/design-system/lib/material/apparatus";
import { LABWARE_COLORS } from "@repo/design-system/lib/material/labware";
import { useMemo, useRef } from "react";
import type { Group } from "three";

/** The bore the spirit rises in, one metre tall, so it is stretched to the spirit's height. */
const BORE_LINE = [
  [0, 0],
  [BORE.radius, 0],
  [BORE.radius, 1],
  [0, 1],
] as const;

/** How tall the numbers of the scale are, in metres. */
const FIGURE = 0.0019;

/**
 * A spirit-in-glass laboratory thermometer, 300 mm long, its bulb's tip on
 * the origin and its stem up +y: a solid glass rod with a bulb of red
 * spirit at its foot, the spirit risen up its bore to the reading, and a
 * scale from -10 °C to 110 °C fired in black on the face toward +z. The
 * thermometer reads `celsius` again on every frame, so a lab that heats it
 * moves the spirit without drawing anything else again.
 *
 * @example
 * <Thermometer celsius={() => water.current} />
 *
 * @param celsius - The temperature the bulb stands in now, in degrees Celsius
 */
export function Thermometer({ celsius }: { readonly celsius: () => number }) {
  const format = usePrintNumber();
  const spirit = useRef<Group>(null);
  const sheet = useMemo(
    () =>
      graduationSheet(
        {
          caption: "°C",
          ink: LABWARE_COLORS.dialInk,
          rise: RISE,
          scale: SCALE,
          size: FIGURE,
        },
        format
      ),
    [format]
  );

  useFrame(() => {
    if (spirit.current) {
      spirit.current.scale.y = spiritAt(celsius()) - BORE.foot;
    }
  });

  return (
    <group>
      <mesh renderOrder={1}>
        <Turn profile={BULB} />
        <Matter color={APPARATUS_COLORS.alcohol} of="liquid" />
      </mesh>
      <group
        position={[0, BORE.foot, STEM * 0.45]}
        ref={spirit}
        scale={[1, spiritAt(celsius()) - BORE.foot, 1]}
      >
        <mesh renderOrder={1}>
          <Turn profile={BORE_LINE} />
          <Matter color={APPARATUS_COLORS.alcohol} of="liquid" />
        </mesh>
      </group>
      <group position={[0, markAt((SCALE.from + SCALE.to) / 2), 0]}>
        <PrintSleeve radius={STEM} sheet={sheet} stock="enamel" />
      </group>
      <mesh renderOrder={2}>
        <Turn profile={ROD} />
        <Borosilicate />
      </mesh>
    </group>
  );
}
