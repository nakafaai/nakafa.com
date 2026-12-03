import {
  cylinderGlass,
  cylinderLiquid,
  cylinderScale,
} from "@repo/design-system/components/three/apparatus/graduate";
import {
  Borosilicate,
  Liquid,
} from "@repo/design-system/components/three/apparatus/vessel";
import { Turn } from "@repo/design-system/components/three/form/part";
import { PrintSleeve } from "@repo/design-system/components/three/print/layer";
import { usePrintNumber } from "@repo/design-system/components/three/print/number";
import { LABWARE_COLORS } from "@repo/design-system/lib/material/labware";
import { useMemo } from "react";

/**
 * An ISO 4788 borosilicate graduated measuring cylinder standing on y = 0:
 * flared glass foot, uniform bore matching `radius` and `capacity`, pouring
 * spout, optional water/solution column with concave meniscus, and fired blue
 * enamel 1 mL / 5 mL / 10 mL graduations.
 *
 * @param capacity - Nominal volume at the top graduation, in millilitres
 * @param holds - Liquid standing inside the cylinder
 * @param ink - Fired enamel ink colour (defaults to Class A blue enamel)
 * @param radius - Inner bore radius, in metres
 * @param scaleAngle - Azimuthal rotation of the graduation sleeve around y, in radians
 */
export function Cylinder({
  capacity,
  holds,
  ink = LABWARE_COLORS.enamelBlue,
  radius,
  scaleAngle = 0,
}: {
  readonly capacity: number;
  readonly holds?: {
    readonly color: string;
    readonly strength?: number;
    readonly volume: number;
  };
  readonly ink?: string;
  readonly radius: number;
  readonly scaleAngle?: number;
}) {
  const format = usePrintNumber();
  const spec = useMemo(() => ({ capacity, radius }), [capacity, radius]);
  const glass = useMemo(() => cylinderGlass(spec), [spec]);
  const scale = useMemo(
    () => cylinderScale(spec, ink, format),
    [format, ink, spec]
  );
  const liquidOutline = useMemo(
    () =>
      holds === undefined ? undefined : cylinderLiquid(spec, holds.volume),
    [holds, spec]
  );

  return (
    <group>
      {holds !== undefined && liquidOutline !== undefined ? (
        <Liquid
          color={holds.color}
          outline={liquidOutline}
          width={radius * 2}
          {...(holds.strength === undefined
            ? {}
            : { strength: holds.strength })}
        />
      ) : null}
      <mesh castShadow renderOrder={2}>
        <Turn profile={glass.outline} spout wall={[glass.wall, glass.base]} />
        <Borosilicate />
      </mesh>
      <group position={[0, scale.middle, 0]} rotation={[0, scaleAngle, 0]}>
        <PrintSleeve radius={scale.radius} sheet={scale.sheet} stock="enamel" />
      </group>
    </group>
  );
}
