import { useFrame, useThree } from "@react-three/fiber";
import { useLabelInk } from "@repo/design-system/components/contents/biology/cell/parts";
import type { IsomerCompound } from "@repo/design-system/components/contents/chemistry/isomer/model";
import {
  isUnsaturated,
  labelAnchors,
} from "@repo/design-system/components/contents/chemistry/isomer/model";
import {
  ANGSTROM,
  BROMINE_ORIGIN,
  BromineStation,
  IsomerModel,
  MODEL_HEIGHT,
  MODEL_ORIGIN,
  SpecimenPlinth,
} from "@repo/design-system/components/contents/chemistry/isomer/parts";
import {
  BENCH_LABEL,
  BENCH_LABEL_OUTLINE,
} from "@repo/design-system/components/contents/chemistry/label";
import {
  SimulationTicker,
  simulationStep,
} from "@repo/design-system/components/contents/simulation/ticker";
import { CameraControls } from "@repo/design-system/components/three/camera/controls";
import { CameraBounds } from "@repo/design-system/components/three/camera/framing";
import { Turn } from "@repo/design-system/components/three/form/part";
import { ThreeLabel } from "@repo/design-system/components/three/label";
import { Matter } from "@repo/design-system/components/three/matter/material";
import {
  useVisualScene,
  useVisualStop,
} from "@repo/design-system/components/visual/card";
import { BENCH_COLORS } from "@repo/design-system/lib/material/bench";
import { ORGANIC_COLORS } from "@repo/design-system/lib/material/organic";
import { useMemo, useRef } from "react";
import type { Group, Mesh, MeshPhysicalMaterial } from "three";

const DROP_START_Y = 0.188;
const LIQUID_TOP_Y = 0.106;

/** Turned teardrop outline of one falling bromine-water droplet. */
const DROP_OUTLINE: readonly (readonly [number, number])[] = [
  [0, -0.0046],
  [0.0028, -0.0038],
  [0.004, -0.0016],
  [0.0035, 0.001],
  [0.0019, 0.0038],
  [0.0006, 0.0062],
  [0, 0.0072],
];

/** Expanding surface ripple ring when the bromine drop enters the solution. */
const RIPPLE_OUTLINE: readonly (readonly [number, number])[] = [
  [0.0076, 0],
  [0.0094, 0],
  [0.0094, 0.001],
  [0.0076, 0.001],
  [0.0076, 0],
];

/**
 * The declared subject envelope in metres: from the left edge of the rotated
 * molecule and plinth across to the bromine station, from the bench top up to
 * the dropper bulb.
 */
const FRAME = {
  x: { max: 0.178, min: -0.172 },
  y: { max: 0.294, min: 0 },
  z: { max: 0.085, min: -0.085 },
};

/**
 * Interactive 3D scene pairing a C4 hydrocarbon ball-and-stick isomer model
 * with a live bromine-water test tube and animated dropper.
 */
export function AlkaneAlkeneScene({
  compound,
  parts,
}: {
  readonly compound: IsomerCompound;
  readonly parts: Readonly<
    Record<
      | "bromineDrop"
      | "carbonAtom"
      | "doubleBond"
      | "hydrogenAtom"
      | "singleBond",
      string
    >
  >;
}) {
  const playing = useVisualScene((card) => card.playing, false);
  const invalidate = useThree((state) => state.invalidate);
  const labelInk = useLabelInk();
  const molRef = useRef<Group>(null);
  const dropRef = useRef<Mesh>(null);
  const dropMatRef = useRef<MeshPhysicalMaterial>(null);
  const rippleRef = useRef<Mesh>(null);
  const phaseRef = useRef(0);

  const unsaturated = isUnsaturated(compound);
  const anchors = useMemo(() => {
    const raw = labelAnchors(compound);
    const toWorld = (point: readonly [number, number, number]) =>
      [
        MODEL_ORIGIN[0] + point[0] * ANGSTROM,
        MODEL_HEIGHT + point[1] * ANGSTROM,
        MODEL_ORIGIN[2] + point[2] * ANGSTROM,
      ] as const;
    const carbon = toWorld(raw.carbon);
    const hydrogen = toWorld(raw.hydrogen);
    const bond = toWorld(raw.bond);
    return {
      bond: [bond[0], 0.001, 0.095] as const,
      carbon: [
        Math.min(carbon[0] - 0.012, -0.155),
        Math.max(carbon[1] + 0.062, 0.198),
        carbon[2] + 0.02,
      ] as const,
      hydrogen: [
        Math.max(hydrogen[0] - 0.008, -0.042),
        hydrogen[1] + 0.018,
        hydrogen[2] + 0.02,
      ] as const,
    };
  }, [compound]);

  useVisualStop(() => {
    phaseRef.current = 0;
    if (molRef.current !== null) {
      molRef.current.rotation.y = 0;
    }
    if (dropRef.current !== null) {
      dropRef.current.position.set(
        BROMINE_ORIGIN[0],
        DROP_START_Y,
        BROMINE_ORIGIN[2]
      );
      dropRef.current.scale.set(1, 1, 1);
    }
    if (dropMatRef.current !== null) {
      dropMatRef.current.opacity = 0.92;
    }
    if (rippleRef.current !== null) {
      rippleRef.current.scale.set(0.01, 0.01, 0.01);
      rippleRef.current.visible = false;
    }
    invalidate();
  });

  useFrame((_, delta) => {
    if (!playing) {
      return;
    }
    phaseRef.current += simulationStep(delta) * 0.78;
    const t = phaseRef.current;

    if (molRef.current !== null) {
      molRef.current.rotation.y = Math.sin(t) * 0.34;
    }

    const cycle = (t * 0.9) % 1;
    if (dropRef.current !== null && dropMatRef.current !== null) {
      if (cycle < 0.76) {
        const fall = (cycle / 0.76) ** 1.65;
        dropRef.current.position.set(
          BROMINE_ORIGIN[0],
          DROP_START_Y - fall * (DROP_START_Y - LIQUID_TOP_Y),
          BROMINE_ORIGIN[2]
        );
        dropRef.current.scale.set(1, 1 + fall * 0.18, 1);
        dropMatRef.current.opacity =
          unsaturated && fall > 0.72
            ? Math.max(0.15, 0.92 - ((fall - 0.72) / 0.28) * 0.77)
            : 0.92;
      } else {
        dropRef.current.position.set(
          BROMINE_ORIGIN[0],
          DROP_START_Y,
          BROMINE_ORIGIN[2]
        );
        const swell = (cycle - 0.76) / 0.24;
        dropRef.current.scale.setScalar(0.35 + swell * 0.65);
        dropMatRef.current.opacity = 0.92;
      }
    }

    if (rippleRef.current !== null) {
      if (cycle >= 0.72) {
        const wave = (cycle - 0.72) / 0.28;
        rippleRef.current.visible = true;
        const s = 0.25 + wave * 1.1;
        rippleRef.current.scale.set(s, 1, s);
      } else {
        rippleRef.current.visible = false;
      }
    }
  });

  return (
    <group>
      <SimulationTicker running={playing} />
      <CameraControls
        cameraPosition={[0.01, 0.19, 0.66]}
        cameraTarget={[0.01, 0.14, 0.01]}
        fov={36}
        framing="content"
        maxDistance={1.4}
        minDistance={0.28}
      />

      <CameraBounds bounds={FRAME}>
        <SpecimenPlinth />
        <group position={MODEL_ORIGIN} ref={molRef}>
          <IsomerModel compound={compound} />
        </group>

        <BromineStation unsaturated={unsaturated} />

        <mesh
          position={[BROMINE_ORIGIN[0], DROP_START_Y, BROMINE_ORIGIN[2]]}
          ref={dropRef}
        >
          <Turn profile={DROP_OUTLINE} />
          <Matter
            color={ORGANIC_COLORS.bromineBrown}
            of="liquid"
            opacity={0.92}
            ref={dropMatRef}
          />
        </mesh>
        <mesh
          position={[
            BROMINE_ORIGIN[0],
            LIQUID_TOP_Y + 0.001,
            BROMINE_ORIGIN[2],
          ]}
          ref={rippleRef}
          scale={[0.01, 0.01, 0.01]}
          visible={false}
        >
          <Turn profile={RIPPLE_OUTLINE} />
          <Matter color={BENCH_COLORS.streamGlint} of="glass" opacity={0.7} />
        </mesh>
      </CameraBounds>

      <ThreeLabel
        anchorX="left"
        anchorY="bottom"
        color={labelInk}
        {...BENCH_LABEL}
        maximumFontSize={16}
        outlineWidth={BENCH_LABEL_OUTLINE}
        position={anchors.carbon}
      >
        <span>{parts.carbonAtom}</span>
      </ThreeLabel>
      <ThreeLabel
        anchorX="left"
        anchorY="bottom"
        color={labelInk}
        {...BENCH_LABEL}
        maximumFontSize={16}
        outlineWidth={BENCH_LABEL_OUTLINE}
        position={anchors.hydrogen}
      >
        <span>{parts.hydrogenAtom}</span>
      </ThreeLabel>
      <ThreeLabel
        anchorX="center"
        anchorY="top"
        color={labelInk}
        {...BENCH_LABEL}
        maximumFontSize={16}
        outlineWidth={BENCH_LABEL_OUTLINE}
        position={anchors.bond}
      >
        <span>{unsaturated ? parts.doubleBond : parts.singleBond}</span>
      </ThreeLabel>
      <ThreeLabel
        anchorX="right"
        anchorY="middle"
        color={labelInk}
        {...BENCH_LABEL}
        maximumFontSize={16}
        outlineWidth={BENCH_LABEL_OUTLINE}
        position={[BROMINE_ORIGIN[0] - 0.018, 0.252, BROMINE_ORIGIN[2] + 0.02]}
      >
        <span>{parts.bromineDrop}</span>
      </ThreeLabel>
    </group>
  );
}
