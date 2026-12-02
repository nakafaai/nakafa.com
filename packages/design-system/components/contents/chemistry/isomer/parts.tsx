import type { IsomerCompound } from "@repo/design-system/components/contents/chemistry/isomer/model";
import {
  moleculeOf,
  stemTarget,
} from "@repo/design-system/components/contents/chemistry/isomer/model";
import {
  Borosilicate,
  Liquid,
} from "@repo/design-system/components/three/apparatus/vessel";
import { Sweep, Turn } from "@repo/design-system/components/three/form/part";
import type { Path } from "@repo/design-system/components/three/form/path";
import { Matter } from "@repo/design-system/components/three/matter/material";
import { MoleculeModel } from "@repo/design-system/components/three/molecule/kit";
import { BENCH_COLORS } from "@repo/design-system/lib/material/bench";
import { LABWARE_COLORS } from "@repo/design-system/lib/material/labware";
import { ORGANIC_COLORS } from "@repo/design-system/lib/material/organic";
import { Array as Arr } from "effect";
import { useMemo } from "react";

/** Where the molecular specimen plinth stands on the bench. */
export const MODEL_ORIGIN = [-0.06, 0, 0.01] as const;

/** Where the bromine-water test station stands on the bench. */
export const BROMINE_ORIGIN = [0.14, 0, 0.012] as const;

/** How high the middle of the molecular model sits above the bench, in metres. */
export const MODEL_HEIGHT = 0.128;

/** How long one angstrom of the molecular model is in scene metres. */
export const ANGSTROM = 0.043;

/** Where the brass turret meets the model's vertical support stem. */
const STEM_FOOT = 0.031;

/** Turned stepped anodised aluminium specimen plinth resting flush on y = 0. */
const PLINTH_OUTLINE: readonly (readonly [number, number])[] = [
  [0, 0],
  [0.068, 0],
  [0.071, 0.003],
  [0.071, 0.012],
  [0.066, 0.017],
  [0.056, 0.018],
  [0.053, 0.02],
  [0, 0.02],
];

/** Turned brushed brass swivel collar seated on top of the specimen plinth. */
const TURRET_OUTLINE: readonly (readonly [number, number])[] = [
  [0, 0.02],
  [0.027, 0.02],
  [0.025, 0.027],
  [0.019, 0.028],
  [0.018, 0.032],
  [0.005, 0.033],
  [0, 0.033],
];

/** Turned oak test-tube block resting flush on y = 0 with a recessed rim. */
const OAK_BLOCK_OUTLINE: readonly (readonly [number, number])[] = [
  [0, 0],
  [0.033, 0],
  [0.035, 0.003],
  [0.035, 0.034],
  [0.032, 0.037],
  [0.019, 0.037],
  [0.017, 0.035],
  [0.017, 0.009],
  [0, 0.009],
];

/** Rubber socket gasket where the test tube enters the oak block. */
const SOCKET_RING_OUTLINE: readonly (readonly [number, number])[] = [
  [0.0166, 0.0355],
  [0.0198, 0.0355],
  [0.0204, 0.0378],
  [0.019, 0.0392],
  [0.0166, 0.0384],
  [0.0166, 0.0355],
];

/** Slim chrome stand post rising from the oak block and bending to hold the dropper. */
const DROPPER_STAND_PATH: Path = {
  bend: 0.009,
  kind: "route",
  points: [
    [0.023, 0.034, -0.016],
    [0.023, 0.228, -0.016],
    [0.006, 0.228, -0.004],
  ],
};

/** Rubber collar gripping the pipette neck at the end of the stand arm. */
const CLAMP_COLLAR_OUTLINE: readonly (readonly [number, number])[] = [
  [0.0057, 0.223],
  [0.0092, 0.223],
  [0.0096, 0.228],
  [0.0092, 0.233],
  [0.0057, 0.233],
  [0.0057, 0.223],
];

/** Round-bottom borosilicate test tube outside profile (y = 0.010..0.168). */
const TUBE_OUTLINE: readonly (readonly [number, number])[] = [
  [0, 0.01],
  ...Arr.makeBy(10, (index): readonly [number, number] => {
    const theta = ((index + 1) / 10) * (Math.PI / 2);
    return [Math.sin(theta) * 0.0165, 0.0265 - Math.cos(theta) * 0.0165];
  }),
  [0.0165, 0.162],
  [0.019, 0.1665],
  [0.0185, 0.168],
];

/** Liquid body inside the test tube, following its round base up to the concave meniscus. */
const TUBE_LIQUID_OUTLINE: readonly (readonly [number, number])[] = [
  [0, 0.0124],
  ...Arr.makeBy(8, (index): readonly [number, number] => {
    const theta = ((index + 1) / 8) * (Math.PI / 2);
    return [Math.sin(theta) * 0.0145, 0.0265 - Math.cos(theta) * 0.0141];
  }),
  [0.0145, 0.104],
  [0.0145, 0.1076],
  [0.013, 0.1068],
  [0.0105, 0.1062],
  [0, 0.106],
];

/** Borosilicate dropper outside profile (local y = 0..0.066). */
const DROPPER_OUTLINE: readonly (readonly [number, number])[] = [
  [0.0014, 0],
  [0.0021, 0.011],
  [0.0049, 0.026],
  [0.0057, 0.062],
  [0.007, 0.066],
];

/** Bromine water column held inside the glass pipette dropper. */
const DROPPER_LIQUID_OUTLINE: readonly (readonly [number, number])[] = [
  [0, 0.021],
  [0.0033, 0.025],
  [0.0042, 0.056],
  [0.0036, 0.0554],
  [0, 0.055],
];

/** Moulded rubber bulb seated over the top rim of the glass dropper. */
const BULB_OUTLINE: readonly (readonly [number, number])[] = [
  [0.0056, 0.061],
  [0.0078, 0.064],
  [0.0082, 0.072],
  [0.0076, 0.086],
  [0.0056, 0.094],
  [0.0026, 0.0975],
  [0, 0.0985],
];

/**
 * Dark anodised turned specimen plinth with a brushed brass swivel turret,
 * resting flush on the laboratory bench.
 */
export function SpecimenPlinth() {
  return (
    <group position={MODEL_ORIGIN}>
      <mesh castShadow receiveShadow>
        <Turn profile={PLINTH_OUTLINE} />
        <Matter color={BENCH_COLORS.balanceBezel} of="anodised" />
      </mesh>
      <mesh castShadow receiveShadow>
        <Turn profile={TURRET_OUTLINE} />
        <Matter finish="brushed" of="brass" />
      </mesh>
    </group>
  );
}

/**
 * One C4 isomer as a ball-and-stick model kit on its stand: black carbons and
 * white hydrogens at real bond lengths and angles, supported from below by a
 * brass stem that enters a carbon atom cleanly with no gap.
 */
export function IsomerModel({
  compound,
}: {
  readonly compound: IsomerCompound;
}) {
  const molecule = useMemo(() => moleculeOf(compound), [compound]);
  const stem = useMemo<Path>(() => {
    const [tx, ty, tz] = stemTarget(compound);
    const topX = tx * ANGSTROM;
    const topY = MODEL_HEIGHT + ty * ANGSTROM;
    const topZ = tz * ANGSTROM;
    return {
      bend: 0.014,
      kind: "route",
      points: [
        [0, STEM_FOOT, 0],
        [0, STEM_FOOT + 0.036, 0],
        [topX, topY - 0.022, topZ],
        [topX, topY, topZ],
      ],
    };
  }, [compound]);

  return (
    <group>
      <mesh castShadow>
        <Sweep ends="flat" path={stem} radius={0.0022} />
        <Matter finish="brushed" of="brass" />
      </mesh>
      <group position={[0, MODEL_HEIGHT, 0]} scale={ANGSTROM}>
        <MoleculeModel molecule={molecule} style="sticks" />
      </group>
    </group>
  );
}

/**
 * Turned oak test-tube block, borosilicate bromine-water test tube with
 * Beer-Lambert liquid absorption, chrome support arm, and hovering dropper.
 */
export function BromineStation({
  unsaturated,
}: {
  readonly unsaturated: boolean;
}) {
  return (
    <group position={BROMINE_ORIGIN}>
      <mesh castShadow receiveShadow>
        <Turn profile={OAK_BLOCK_OUTLINE} />
        <Matter of="oak" />
      </mesh>
      <mesh receiveShadow>
        <Turn profile={SOCKET_RING_OUTLINE} />
        <Matter of="rubber" />
      </mesh>

      <mesh castShadow>
        <Sweep ends="round" path={DROPPER_STAND_PATH} radius={0.0022} />
        <Matter finish="polished" of="chrome" />
      </mesh>
      <mesh castShadow>
        <Turn profile={CLAMP_COLLAR_OUTLINE} />
        <Matter of="rubber" />
      </mesh>

      <Liquid
        color={unsaturated ? LABWARE_COLORS.glass : ORGANIC_COLORS.bromineBrown}
        outline={TUBE_LIQUID_OUTLINE}
        strength={unsaturated ? 3 : 85}
        width={0.028}
      />

      <mesh castShadow renderOrder={2}>
        <Turn profile={TUBE_OUTLINE} wall={[0.0016, 0.0022]} />
        <Borosilicate />
      </mesh>

      <group position={[0, 0.194, 0]}>
        <Liquid
          color={ORGANIC_COLORS.bromineBrown}
          outline={DROPPER_LIQUID_OUTLINE}
          strength={95}
          width={0.007}
        />
        <mesh castShadow renderOrder={2}>
          <Turn profile={DROPPER_OUTLINE} wall={0.001} />
          <Borosilicate />
        </mesh>
        <mesh castShadow>
          <Turn profile={BULB_OUTLINE} />
          <Matter of="rubber" />
        </mesh>
      </group>
    </group>
  );
}
