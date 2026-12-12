import { useLabelInk } from "@repo/design-system/components/contents/biology/cell/parts";
import {
  FLOW,
  HEAD,
  HOMES,
  homesLit,
} from "@repo/design-system/components/contents/physics/renewable-energy/microhydro/stream";
import { useQuantity } from "@repo/design-system/components/contents/simulation/quantity";
import { InlineMath } from "@repo/design-system/components/markdown/math";
import { GuideLine } from "@repo/design-system/components/three/apparatus/guide";
import { ArrowHelper } from "@repo/design-system/components/three/arrow";
import { CameraControls } from "@repo/design-system/components/three/camera/controls";
import { CameraBounds } from "@repo/design-system/components/three/camera/framing";
import { Current } from "@repo/design-system/components/three/energy/current";
import { Hamlet } from "@repo/design-system/components/three/energy/hamlet";
import { Home } from "@repo/design-system/components/three/energy/home";
import {
  Forebay,
  PipeSaddles,
} from "@repo/design-system/components/three/energy/hydro";
import { landHeight } from "@repo/design-system/components/three/energy/land";
import { LinePole } from "@repo/design-system/components/three/energy/pole";
import { Rise } from "@repo/design-system/components/three/energy/rise";
import { Sweep } from "@repo/design-system/components/three/form/part";
import { ThreeLabel } from "@repo/design-system/components/three/label";
import { SurfaceMaterial } from "@repo/design-system/components/three/surface/material";
import { MACHINE_COLORS } from "@repo/design-system/lib/material/machine";
import { PLOT_COLORS } from "@repo/design-system/lib/plot";
import { Array as Arr } from "effect";
import { useMemo } from "react";

/** The colours of the water's flow and of the electricity, shared by the scene and the facts. */
export const HYDRO_COLORS = {
  power: PLOT_COLORS.orange,
  water: PLOT_COLORS.teal,
} as const;

/** The hill the stream comes down: its middle along x, its radius and the share of it that is level on top, in metres. */
const HILL = { plateau: 0.22, radius: 36, x: -32 } as const;

/** Where the intake's forebay stands on the hill's brow, along x. */
const INTAKE_X = HILL.x + HILL.radius * HILL.plateau - 1.2;

/** How deep the forebay's water stands above the hill's top, and the turbine's height in the powerhouse. */
const POND = 0.7;
const TURBINE = 0.6;

/** The powerhouse: where it stands along x, and its width and depth. */
const POWERHOUSE = { deep: 3.6, wide: 4.6, x: 9 } as const;

/** The hamlet's sixteen cottages in four rows of four beyond the powerhouse, the nearest the line lit first. */
const COTTAGES = Arr.flatMap(Arr.range(0, 3), (row) =>
  Arr.map(Arr.range(0, 3), (column) => ({
    at: [19 + column * 7.4 + (row % 2) * 1.6, 0, 6 - row * 7.2] as const,
    turn: (row % 2) * 0.06,
  }))
);

/** The pole of the line from the powerhouse to the hamlet, along x, where it stands along z, and how high its crossarm stands. */
const POLES = [13.5] as const;
const POLE_Z = 2.4;
const POLE_HIGH = 6.7;

/** Where the line's last span meets the first cottage, on its gable wall below the eaves. */
const DROP = [16.25, 2.2, 6] as const;

/** The radii of the penstock and of the line's wire, in metres. */
const PIPE = 0.16;
const WIRE = 0.03;

/** What the camera keeps in frame: the hill's brow, the pipe, the powerhouse and the hamlet, at the highest head. */
const FRAME = {
  x: { max: 46, min: INTAKE_X - 6 },
  y: { max: HEAD.max + 3, min: 0 },
  z: { max: 10, min: -18 },
} as const;

/**
 * A microhydro plant on a hillside: a forebay on the hill's brow takes part
 * of the stream, a steel penstock on concrete saddles carries it down the
 * head to the turbine in a small powerhouse, and a wooden pole line carries
 * the electricity to a hamlet of sixteen cottages, as many of them lit as
 * the power allows. Water pulses down the pipe as fast as the flow, and a
 * mark beside it reads the head.
 *
 * @param flow - The flow through the pipe, in litres per second
 * @param head - The head, from the forebay's water to the turbine, in metres
 */
export function MicrohydroScene({
  flow,
  head,
}: {
  readonly flow: number;
  readonly head: number;
}) {
  const measure = useQuantity();
  const ink = useLabelInk();
  const top = head + TURBINE - POND;
  const land = useMemo(
    () => ({
      drop: top,
      plateau: HILL.plateau,
      radius: HILL.radius,
      rough: 1.4,
    }),
    [top]
  );
  const pipe = useMemo(() => {
    const start = INTAKE_X + 1.6;
    const end = POWERHOUSE.x - POWERHOUSE.wide / 2 + 0.2;
    const steps = Math.ceil((end - start) / 3);
    return Arr.map(Arr.range(0, steps), (step) => {
      const x = start + ((end - start) * step) / steps;
      const ground =
        x > HILL.x + HILL.radius ? 0 : top + landHeight(land, x - HILL.x, 0);
      return [x, Math.max(ground, 0) + 0.55, 0] as const;
    });
  }, [land, top]);
  const saddles = useMemo(
    () => Arr.filter(pipe, (_, index) => index % 2 === 1),
    [pipe]
  );
  const line = useMemo(
    () => [
      [POWERHOUSE.x + 1.6, 3.2, POWERHOUSE.deep / 2 + 0.1] as const,
      ...Arr.map(POLES, (x) => [x, POLE_HIGH + WIRE, POLE_Z + 0.6] as const),
      DROP,
    ],
    []
  );
  const lit = homesLit(flow, head);

  return (
    <group>
      <CameraControls
        cameraPosition={[8, 40, 58]}
        cameraTarget={[6, 4, -4]}
        fov={32}
        framing="content"
        maxDistance={240}
        maxPolarAngle={Math.PI / 2 - 0.05}
        minDistance={30}
      />
      <CameraBounds bounds={FRAME}>
        <group position={[INTAKE_X, top, 0]}>
          <Forebay pond={POND} />
        </group>
        <mesh castShadow receiveShadow>
          <Sweep ends="flat" path={pipe} radius={PIPE} />
          <SurfaceMaterial
            color={MACHINE_COLORS.galvanised}
            metalness={1}
            roughness={0.55}
            surface="brushed"
          />
        </mesh>
        <PipeSaddles radius={PIPE} under={saddles} />
        <group position={[POWERHOUSE.x, 0, 0]}>
          <Home
            depth={POWERHOUSE.deep}
            overhang={0.3}
            walls={2.6}
            width={POWERHOUSE.wide}
          />
        </group>
        {Arr.map(POLES, (x) => (
          <group key={x} position={[x, 0, POLE_Z]}>
            <LinePole arm={1.4} high={POLE_HIGH} radius={0.13} />
          </group>
        ))}
        <Hamlet cottages={COTTAGES} lit={lit} />
      </CameraBounds>
      <CameraBounds exclude>
        <Rise ground="grass" rise={{ at: [HILL.x, top, 0], land }} />
        <Current
          color={HYDRO_COLORS.water}
          pace={0.12 + 0.16 * Math.sqrt(head / HEAD.max)}
          path={pipe}
          pulses={Math.max(2, Math.round((flow / FLOW.max) * 10))}
          radius={0.17}
        />
        <Current
          color={HYDRO_COLORS.power}
          pace={0.3}
          path={line}
          pulses={Math.max(1, Math.round((lit / HOMES) * 8))}
          radius={WIRE}
        />
        <group position={[2, 0, 8]}>
          <ArrowHelper
            arrowSize={0.9}
            color={PLOT_COLORS.violet}
            from={[0, (TURBINE + top + POND) / 2, 0]}
            lineWidth={3}
            to={[0, top + POND, 0]}
          />
          <ArrowHelper
            arrowSize={0.9}
            color={PLOT_COLORS.violet}
            from={[0, (TURBINE + top + POND) / 2, 0]}
            lineWidth={3}
            to={[0, TURBINE, 0]}
          />
          <ThreeLabel
            anchorX="right"
            color={ink}
            position={[-1.2, (TURBINE + top + POND) / 2, 0]}
          >
            <InlineMath math={`h=${measure(head, "\\text{ m}", 0)}`} />
          </ThreeLabel>
        </group>
        <GuideLine
          color={PLOT_COLORS.violet}
          dashed
          dashSize={0.8}
          gapSize={0.6}
          points={[
            [INTAKE_X, top + POND, 1.4],
            [2, top + POND, 8],
          ]}
        />
      </CameraBounds>
    </group>
  );
}
