import type { SwathSpec } from "@repo/design-system/components/three/habitat/scan";
import {
  swathBand,
  swathFan,
} from "@repo/design-system/components/three/habitat/scan";
import { useEffect, useMemo } from "react";
import {
  AdditiveBlending,
  BufferAttribute,
  BufferGeometry,
  DoubleSide,
} from "three";

/** Builds an indexed vertex-coloured geometry from flat typed arrays. */
function buildGeometry(mesh: {
  readonly colors: Float32Array;
  readonly indices: Uint16Array;
  readonly positions: Float32Array;
}) {
  const geometry = new BufferGeometry();
  geometry.setAttribute("position", new BufferAttribute(mesh.positions, 3));
  geometry.setAttribute("color", new BufferAttribute(mesh.colors, 3));
  geometry.setIndex(new BufferAttribute(mesh.indices, 1));
  return geometry;
}

/**
 * The scanning swath of an Earth-observing satellite: a translucent fan of
 * sightlines leaving the nadir instrument and a soft band of light along the
 * ground strip it sweeps over the planet.
 *
 * @param color - Colour of the instrument scan beam
 */
export function Swath({
  bandHalf,
  color,
  from,
  halfSwath,
  heading,
  planetRadius,
  steps = 24,
  zenith,
}: Omit<SwathSpec, "steps"> & {
  readonly color: string;
  readonly steps?: number;
}) {
  const [fromX, fromY, fromZ] = from;
  const [headX, headY, headZ] = heading;
  const [zenX, zenY, zenZ] = zenith;

  const { band, fan } = useMemo(() => {
    const spec: SwathSpec = {
      bandHalf,
      from: [fromX, fromY, fromZ],
      halfSwath,
      heading: [headX, headY, headZ],
      planetRadius,
      steps,
      zenith: [zenX, zenY, zenZ],
    };
    return {
      band: buildGeometry(swathBand(spec)),
      fan: buildGeometry(swathFan(spec)),
    };
  }, [
    bandHalf,
    fromX,
    fromY,
    fromZ,
    halfSwath,
    headX,
    headY,
    headZ,
    planetRadius,
    steps,
    zenX,
    zenY,
    zenZ,
  ]);

  useEffect(
    () => () => {
      band.dispose();
      fan.dispose();
    },
    [band, fan]
  );

  return (
    <group>
      <mesh geometry={fan}>
        <meshBasicMaterial
          blending={AdditiveBlending}
          color={color}
          depthWrite={false}
          side={DoubleSide}
          toneMapped={false}
          transparent
          vertexColors
        />
      </mesh>
      <mesh geometry={band}>
        <meshBasicMaterial
          blending={AdditiveBlending}
          color={color}
          depthWrite={false}
          side={DoubleSide}
          toneMapped={false}
          transparent
          vertexColors
        />
      </mesh>
    </group>
  );
}
