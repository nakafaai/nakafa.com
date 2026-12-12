import { RoundedBox } from "@react-three/drei";
import {
  ABSORBED_SUNLIGHT,
  ABSORPTANCE,
  BARE_TEMPERATURE,
  backRadiation,
  surfaceEmission,
  surfaceTemperature,
} from "@repo/design-system/components/contents/physics/renewable-energy/greenhouse/layer";
import { useQuantity } from "@repo/design-system/components/contents/simulation/quantity";
import { SimulationTicker } from "@repo/design-system/components/contents/simulation/ticker";
import { InlineMath } from "@repo/design-system/components/markdown/math";
import { CameraControls } from "@repo/design-system/components/three/camera/controls";
import { CameraBounds } from "@repo/design-system/components/three/camera/framing";
import { Flux } from "@repo/design-system/components/three/energy/flux";
import { Sweep } from "@repo/design-system/components/three/form/part";
import { ThreeLabel } from "@repo/design-system/components/three/label";
import { Matter } from "@repo/design-system/components/three/matter/material";
import { SurfaceMaterial } from "@repo/design-system/components/three/surface/material";
import { useVisualScene } from "@repo/design-system/components/visual/card";
import { getColor } from "@repo/design-system/lib/color";
import { ENERGY_COLORS } from "@repo/design-system/lib/material/energy";
import { MACHINE_COLORS } from "@repo/design-system/lib/material/machine";
import { ROAD_COLORS } from "@repo/design-system/lib/material/road";
import { PLOT_COLORS } from "@repo/design-system/lib/plot";
import { Array as Arr } from "effect";
import { useMemo } from "react";
import { Color } from "three";

/** The colours of sunlight and of infrared, shared by the arrows and the readout. */
export const LIGHT_COLORS = {
  infrared: PLOT_COLORS.pink,
  sunlight: PLOT_COLORS.amber,
} as const;

/**
 * The patch of ground: how wide, how deep back and how thick the block of
 * soil is. Its lawn's top is y = 0 and the block stands on the table under it.
 */
const GROUND = { deep: 0.3, thick: 0.07, wide: 0.72 } as const;

/** The layer of atmosphere over it: how high its underside is and how thick it is. */
const LAYER = { thick: 0.03, under: 0.36 } as const;

/** How high the arrows from space start, over the layer. */
const SPACE = 0.66;

/** The widest flux an arrow carries, in watts per square metre, and its shaft's radius. */
const WIDEST = {
  flux: surfaceEmission(ABSORPTANCE.max),
  radius: 0.026,
} as const;

/** Where each arrow runs along x: sunlight in, the ground's infrared, and the layer's up and down. */
const LANES = {
  down: 0.25,
  emitted: -0.02,
  sunlight: -0.24,
  up: 0.12,
} as const;

/** The ground, the layer and the arrows with their labels, framed at every width. */
const FRAME = {
  x: { max: GROUND.wide / 2 + 0.06, min: -GROUND.wide / 2 },
  y: { max: SPACE + 0.04, min: -GROUND.thick - 0.01 },
  z: { max: GROUND.deep / 2, min: -GROUND.deep / 2 },
} as const;

/** How many kelvin over a bare planet's temperature dry the lawn out fully. */
const PARCHED = 55;

/** The shaft's radius of an arrow carrying `flux` watts per square metre. */
function radiusOf(flux: number) {
  return (flux / WIDEST.flux) * WIDEST.radius;
}

/** A label beside an arrow: light ink on a dark halo, reading to the right of `position`. */
function Reading({
  children,
  position,
}: {
  readonly children: string;
  readonly position: readonly [number, number, number];
}) {
  return (
    <ThreeLabel
      anchorX="left"
      color={getColor("WHITE")}
      fontSize={0.017}
      minimumFontSize={14}
      outlineColor={getColor("ZINC", 950)}
      outlineWidth={0.0022}
      position={position}
    >
      <InlineMath math={children} />
    </ThreeLabel>
  );
}

/**
 * A model of the simplest greenhouse effect on a studio table: a block of
 * ground under a slab of atmosphere held on four posts. Arrows as thick as
 * the energy they carry each second through a square metre run between
 * them: sunlight down through the layer into the ground, the ground's
 * infrared up into the layer, the share that passes it on up to space, and
 * the layer's own infrared, half up to space and half back down. The more
 * of the ground's infrared the layer absorbs, the more it darkens and the
 * warmer the ground has to be to shed it all, drying its lawn toward sand.
 *
 * @param absorptance - The share of the ground's infrared the layer absorbs
 */
export function GreenhouseScene({
  absorptance,
}: {
  readonly absorptance: number;
}) {
  const measure = useQuantity();
  const playing = useVisualScene((card) => card.playing, false);
  const emitted = surfaceEmission(absorptance);
  const back = backRadiation(absorptance);
  const passed = (1 - absorptance) * emitted;
  const top = LAYER.under + LAYER.thick;
  const kelvin = surfaceTemperature(absorptance);
  const warmth = Math.min(Math.max((kelvin - BARE_TEMPERATURE) / PARCHED, 0), 1);
  const lawn = useMemo(
    () =>
      `#${new Color(ROAD_COLORS.grass)
        .lerp(new Color(MACHINE_COLORS.sand), warmth * 0.6)
        .getHexString()}`,
    [warmth]
  );
  const unit = "\\text{ W/m}^2";

  return (
    <group>
      <SimulationTicker running={playing} />
      <CameraControls
        cameraPosition={[0.05, 0.42, 1.25]}
        cameraTarget={[0.02, 0.28, 0]}
        fov={30}
        framing="content"
        maxPolarAngle={Math.PI * 0.48}
      />
      <CameraBounds bounds={FRAME}>
        <RoundedBox
          args={[GROUND.wide, GROUND.thick, GROUND.deep]}
          castShadow
          position={[0, -GROUND.thick / 2 - 0.01, 0]}
          radius={0.004}
          receiveShadow
          smoothness={3}
        >
          <SurfaceMaterial
            bump={1}
            color={ENERGY_COLORS.soil}
            repeat={[6, 1]}
            roughness={0.96}
            surface="soil"
          />
        </RoundedBox>
        <RoundedBox
          args={[GROUND.wide, 0.012, GROUND.deep]}
          position={[0, -0.006, 0]}
          radius={0.003}
          receiveShadow
          smoothness={2}
        >
          <SurfaceMaterial
            color={lawn}
            repeat={[8, 4]}
            roughness={0.9}
            surface="grass"
          />
        </RoundedBox>
        {Arr.map([-1, 1] as const, (x) =>
          Arr.map([-1, 1] as const, (z) => (
            <mesh castShadow key={`${x}:${z}`}>
              <Sweep
                path={[
                  [
                    x * (GROUND.wide / 2 - 0.02),
                    0,
                    z * (GROUND.deep / 2 - 0.02),
                  ],
                  [
                    x * (GROUND.wide / 2 - 0.02),
                    LAYER.under,
                    z * (GROUND.deep / 2 - 0.02),
                  ],
                ]}
                radius={0.004}
              />
              <Matter finish="brushed" of="steel" />
            </mesh>
          ))
        )}
        <RoundedBox
          args={[GROUND.wide, LAYER.thick, GROUND.deep]}
          position={[0, LAYER.under + LAYER.thick / 2, 0]}
          radius={0.004}
          renderOrder={3}
          smoothness={3}
        >
          <Matter
            color={getColor("SLATE", 400)}
            of="plastic"
            opacity={0.18 + absorptance * 0.55}
          />
        </RoundedBox>
        <Flux
          color={LIGHT_COLORS.sunlight}
          from={[LANES.sunlight, SPACE, 0]}
          radius={radiusOf(ABSORBED_SUNLIGHT)}
          to={[LANES.sunlight, 0.004, 0]}
        />
        <Flux
          color={LIGHT_COLORS.infrared}
          from={[LANES.emitted, 0.004, 0]}
          radius={radiusOf(emitted)}
          to={[LANES.emitted, LAYER.under - 0.004, 0]}
        />
        <Flux
          color={LIGHT_COLORS.infrared}
          from={[LANES.emitted, top + 0.004, 0]}
          radius={radiusOf(passed)}
          to={[LANES.emitted, SPACE, 0]}
        />
        <Flux
          color={LIGHT_COLORS.infrared}
          from={[LANES.up, top + 0.004, 0]}
          radius={radiusOf(back)}
          to={[LANES.up, SPACE, 0]}
        />
        <Flux
          color={LIGHT_COLORS.infrared}
          from={[LANES.down, LAYER.under - 0.004, 0]}
          radius={radiusOf(back)}
          to={[LANES.down, 0.004, 0]}
        />
        <Reading position={[LANES.sunlight + 0.04, SPACE - 0.04, 0]}>
          {measure(ABSORBED_SUNLIGHT, unit, 0)}
        </Reading>
        <Reading position={[LANES.emitted + 0.04, LAYER.under / 2, 0]}>
          {measure(emitted, unit, 0)}
        </Reading>
        <Reading position={[LANES.down + 0.04, LAYER.under / 2, 0]}>
          {measure(back, unit, 0)}
        </Reading>
        <Reading
          position={[
            -GROUND.wide / 2 + 0.02,
            -GROUND.thick / 2,
            GROUND.deep / 2 + 0.004,
          ]}
        >
          {`T=${measure(kelvin, "\\text{ K}", 0)}`}
        </Reading>
      </CameraBounds>
    </group>
  );
}
