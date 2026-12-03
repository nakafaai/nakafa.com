import { Turn } from "@repo/design-system/components/three/form/part";
import { Machined } from "@repo/design-system/components/three/instrument/machined";
import {
  PENCIL,
  pencilBodyRadius,
  pencilParts,
} from "@repo/design-system/components/three/instrument/shaft";
import { SurfaceMaterial } from "@repo/design-system/components/three/surface/material";
import { INSTRUMENT_COLORS } from "@repo/design-system/lib/material/instrument";
import { useMemo } from "react";

/**
 * A sharpened wooden hexagonal pencil lying flat on a surface at y = 0,
 * spanning from x = 0 (rubber eraser end) to x = `length` (graphite tip),
 * in metres: domed eraser, crimped aluminium ferrule, 6-sided lacquered
 * hexagonal barrel, sharpened cedar cone, and dark graphite lead tip.
 *
 * @param color - Lacquer paint colour of the hexagonal barrel
 * @param length - Total length from eraser to graphite point, in metres
 */
export function Pencil({
  color,
  length,
}: {
  readonly color: string;
  readonly length: number;
}) {
  const parts = useMemo(() => pencilParts(length), [length]);
  const bodyRadius = useMemo(
    () => pencilBodyRadius(parts.bodyStart, parts.bodyEnd),
    [parts.bodyEnd, parts.bodyStart]
  );

  return (
    <group position={[0, PENCIL.flats, 0]}>
      <mesh castShadow receiveShadow rotation={[0, 0, -Math.PI / 2]}>
        <Turn profile={parts.eraserProfile} />
        <SurfaceMaterial
          bump={0.3}
          color={INSTRUMENT_COLORS.eraser}
          roughness={0.82}
          surface="rubber"
        />
      </mesh>
      <mesh
        castShadow
        position={[parts.ferruleStart, 0, 0]}
        receiveShadow
        rotation={[0, 0, -Math.PI / 2]}
      >
        <Turn profile={parts.ferruleProfile} />
        <SurfaceMaterial
          bump={0.22}
          color={INSTRUMENT_COLORS.satinChrome}
          metalness={0.95}
          repeat={[3, 2]}
          roughness={0.28}
          surface="brushed"
        />
      </mesh>
      <Machined
        around={6}
        faceted
        radius={bodyRadius}
        stations={parts.bodyStations}
      >
        <SurfaceMaterial
          bump={0.08}
          coat={0.75}
          color={color}
          repeat={[2, 4]}
          roughness={0.3}
          surface="paint"
        />
      </Machined>
      <mesh
        castShadow
        position={[parts.coneStart, 0, 0]}
        receiveShadow
        rotation={[0, 0, -Math.PI / 2]}
      >
        <Turn profile={parts.woodProfile} />
        <SurfaceMaterial
          bump={0.35}
          color={INSTRUMENT_COLORS.pencilWood}
          repeat={[2, 2]}
          roughness={0.72}
          surface="wood"
        />
      </mesh>
      <mesh
        castShadow
        position={[parts.leadStart, 0, 0]}
        receiveShadow
        rotation={[0, 0, -Math.PI / 2]}
      >
        <Turn profile={parts.leadProfile} />
        <SurfaceMaterial
          bump={0.25}
          color={INSTRUMENT_COLORS.graphite}
          metalness={0.2}
          roughness={0.48}
          surface="stone"
        />
      </mesh>
    </group>
  );
}
