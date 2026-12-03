import type { BiologyLabProps } from "@repo/design-system/components/contents/biology/lab";
import { BiologyLabFrame } from "@repo/design-system/components/contents/biology/lab";
import { RotatingGroup } from "@repo/design-system/components/contents/biology/motion";
import { CameraBounds } from "@repo/design-system/components/three/camera/framing";
import {
  Air,
  Planet,
} from "@repo/design-system/components/three/habitat/planet";
import { Satellite } from "@repo/design-system/components/three/habitat/satellite";
import { Stars } from "@repo/design-system/components/three/habitat/sky";
import { Swath } from "@repo/design-system/components/three/habitat/swath";
import { useStage } from "@repo/design-system/components/three/stage/context";
import type { NarrowCameraPose } from "@repo/design-system/lib/geometry/camera";
import { ECOLOGY_COLORS } from "@repo/design-system/lib/material/ecology";
import { Euler, Vector3 } from "three";

const CLIMATE_OBSERVATION_VIEW = {
  cameraPosition: [2.55, 1.58, 3.48],
  cameraTarget: [0.02, 0.12, 0.02],
  narrowCameraPosition: [2.55, 1.58, 3.48],
} satisfies NarrowCameraPose;

/** The Earth's radius in the scene. */
const EARTH = 1.14;

/**
 * How fast the air thins with height and how far its haze reaches, both a
 * little deeper than the real atmosphere so the limb reads at this size.
 */
const AIR = { depth: 0.014, reach: EARTH * 1.14 } as const;

/** How far away the stars stand. */
const STAR_DISTANCE = 40;

/** Where the satellite flies and how it is turned, beside the turning Earth. */
const ORBIT = {
  place: new Vector3(1.152, 1.416, 0.696),
  turn: new Euler(0.12, -0.58, 0.08),
} as const;

/** The direction from the Earth's middle up to the satellite. */
const ZENITH = ORBIT.place.clone().normalize();

/** The axis the instrument's mirror swings about: the way the satellite flies. */
const HEADING = new Vector3()
  .crossVectors(ZENITH, new Vector3(0, 1, 0))
  .cross(ZENITH)
  .normalize();

/** How far to each side of the point below the satellite the instrument scans, in radians. */
const HALF_SWATH = 0.2;

/** Half the width of the scanned band on the ground, in scene units. */
const BAND_HALF = 0.02;

/** Where the nadir optical instrument looks out toward Earth. */
const INSTRUMENT = new Vector3(0, 0, -0.36)
  .applyEuler(ORBIT.turn)
  .add(ORBIT.place)
  .addScaledVector(ZENITH, -0.14);

const FROM: readonly [number, number, number] = [
  INSTRUMENT.x,
  INSTRUMENT.y,
  INSTRUMENT.z,
];
const HEADING_VEC: readonly [number, number, number] = [
  HEADING.x,
  HEADING.y,
  HEADING.z,
];
const ZENITH_VEC: readonly [number, number, number] = [
  ZENITH.x,
  ZENITH.y,
  ZENITH.z,
];

/**
 * Earth seen from orbit under drifting weather, with a procedural
 * Earth-observing spacecraft scanning a swath across ocean, cloud and land.
 */
export function ClimateObservationLab(props: BiologyLabProps) {
  return (
    <BiologyLabFrame
      scene={ClimateObservationScene}
      setting="space"
      view={CLIMATE_OBSERVATION_VIEW}
      {...props}
    />
  );
}

/**
 * The scene: the Earth turning under its weather against the stars, and the
 * procedural Earth-observing spacecraft above it with the strip its nadir
 * instrument scans.
 */
function ClimateObservationScene() {
  const { sun } = useStage();

  return (
    <group position={[0, -0.04, 0]}>
      <CameraBounds exclude>
        <Stars backdrop radius={STAR_DISTANCE} />
        <Air
          depth={AIR.depth}
          radius={EARTH}
          reach={AIR.reach}
          strength={0.9}
          sun={sun}
        />
      </CameraBounds>
      <group rotation={[-0.08, -0.3, 0.02]}>
        <RotatingGroup speed={0.012}>
          <Globe />
        </RotatingGroup>
        <Swath
          bandHalf={BAND_HALF}
          color={ECOLOGY_COLORS.sensorSwath}
          from={FROM}
          halfSwath={HALF_SWATH}
          heading={HEADING_VEC}
          planetRadius={EARTH}
          zenith={ZENITH_VEC}
        />
        <group position={ORBIT.place} rotation={ORBIT.turn}>
          <Satellite />
        </group>
      </group>
    </group>
  );
}

/** The Earth, lit from where the stage's sun stands. */
function Globe() {
  const { sun } = useStage();

  return (
    <group rotation={[0.08, -1.35, 0]}>
      <Planet body="earth" radius={EARTH} sun={sun} />
    </group>
  );
}
