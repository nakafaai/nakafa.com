import { traceRays } from "@repo/design-system/components/contents/physics/renewable-energy/sun/rays";
import { InlineMath } from "@repo/design-system/components/markdown/math";
import { ArrowHelper } from "@repo/design-system/components/three/arrow";
import { CameraControls } from "@repo/design-system/components/three/camera/controls";
import { CameraBounds } from "@repo/design-system/components/three/camera/framing";
import {
  PANEL,
  panelSize,
} from "@repo/design-system/components/three/energy/cells";
import { Current } from "@repo/design-system/components/three/energy/current";
import {
  MOUNT_DECK,
  PoleMount,
} from "@repo/design-system/components/three/energy/mount";
import { SolarPanel } from "@repo/design-system/components/three/energy/panel";
import { Sweep } from "@repo/design-system/components/three/form/part";
import { ThreeLabel } from "@repo/design-system/components/three/label";
import { Matter } from "@repo/design-system/components/three/matter/material";
import { Beam } from "@repo/design-system/components/three/optic/beam";
import { ENERGY_COLORS } from "@repo/design-system/lib/material/energy";
import { PLOT_COLORS } from "@repo/design-system/lib/plot";
import { Array as Arr } from "effect";
import { useMemo } from "react";

/** The height of the mount's pivot above the grass, in metres. */
const PIVOT = 1.25;

/** How far apart neighbouring rays run, square to their travel: an eighth of the panel's length. */
const SPACING = panelSize().length / 8;

/**
 * Where the sheet of rays cuts across the panel's width: nearer the camera
 * than the pole, the strut and the rails, so no ray ever meets them.
 */
const SHEET = 0.2;

/** How far the panel's glass stands above the pivot, square to the panel. */
const LIFT = MOUNT_DECK + PANEL.depth - 0.003;

/** The radius of the arc that marks the angle between the rays and the normal, in metres. */
const ARC = 0.36;

/** How long the panel's normal is drawn, in metres. */
const NORMAL = 0.62;

/** How fast the glints of light run down the rays that reach the glass, in metres a second, and how far apart they ride. */
const GLINT = { apart: 1.4, speed: 1.1 } as const;

/** What the camera keeps in frame at every width: the panel at any tilt, its mount and the grass under it. */
const FRAME = {
  x: { max: 0.85, min: -0.85 },
  y: { max: 2, min: 0 },
  z: { max: 0.5, min: -0.5 },
} as const;

/**
 * A solar panel on a tilting pole mount in a field, under the parallel rays
 * of a sun `sun` degrees high. The rays that meet the panel end on its glass
 * in full brightness and the rest run on to the grass, so a panel turned
 * toward the sun catches more of them; glints of light run down the rays
 * that reach the glass while the card plays, and the panel's normal shows
 * the angle the rays make with it.
 *
 * @param sun - The sun's height above the horizon, in degrees
 * @param tilt - The panel's tilt toward the sun, in degrees
 */
export function SunScene({
  sun,
  tilt,
}: {
  readonly sun: number;
  readonly tilt: number;
}) {
  const turn = (tilt * Math.PI) / 180;
  const normal = [-Math.sin(turn), Math.cos(turn)] as const;
  const middle = [normal[0] * LIFT, PIVOT + normal[1] * LIFT] as const;
  const rays = useMemo(() => {
    const angle = (tilt * Math.PI) / 180;
    return traceRays(
      sun,
      {
        half: panelSize().length / 2,
        middle: [-Math.sin(angle) * LIFT, PIVOT + Math.cos(angle) * LIFT],
        tilt: angle,
      },
      SPACING
    );
  }, [sun, tilt]);
  const sunward = ((90 - sun) * Math.PI) / 180;
  const between = (sunward - turn) / 2 + turn;

  return (
    <group>
      <CameraControls
        cameraPosition={[-0.9, 2.4, 4.3]}
        cameraTarget={[0, 0.95, 0]}
        fov={34}
        framing="content"
        maxDistance={9}
        maxPolarAngle={Math.PI / 2 - 0.04}
        minDistance={1.6}
      />
      <CameraBounds bounds={FRAME}>
        <PoleMount height={PIVOT} tilt={turn}>
          <SolarPanel />
        </PoleMount>
      </CameraBounds>
      <CameraBounds exclude>
        {Arr.map(rays, (ray) => (
          <Beam
            color={ENERGY_COLORS.sunDisc}
            key={`${ray.start[0]}:${ray.start[1]}`}
            points={[
              [ray.start[0], ray.start[1], SHEET],
              [ray.end[0], ray.end[1], SHEET],
            ]}
            strength={ray.hits ? 1 : 0.14}
            width={ray.hits ? 0.009 : 0.004}
          />
        ))}
        {Arr.map(
          Arr.filter(rays, (ray) => ray.hits),
          (ray) => {
            const length = Math.hypot(
              ray.end[0] - ray.start[0],
              ray.end[1] - ray.start[1]
            );
            return (
              <Current
                bare
                color={ENERGY_COLORS.sunDisc}
                key={`${ray.start[0]}:${ray.start[1]}`}
                pace={GLINT.speed / length}
                path={[
                  [ray.start[0], ray.start[1], SHEET],
                  [ray.end[0], ray.end[1], SHEET],
                ]}
                pulses={Math.max(1, Math.round(length / GLINT.apart))}
                radius={0.006}
              />
            );
          }
        )}
        <ArrowHelper
          arrowSize={0.07}
          color={PLOT_COLORS.teal}
          from={[middle[0], middle[1], 0]}
          lineWidth={3}
          to={[
            middle[0] + normal[0] * NORMAL,
            middle[1] + normal[1] * NORMAL,
            0,
          ]}
        />
        {Math.abs(sunward - turn) > 0.03 ? (
          <mesh>
            <Sweep
              ends="round"
              path={Arr.map(Arr.range(0, 16), (step) => {
                const angle = turn + ((sunward - turn) * step) / 16;
                return [
                  middle[0] - Math.sin(angle) * ARC,
                  middle[1] + Math.cos(angle) * ARC,
                  0,
                ] as const;
              })}
              radius={0.006}
            />
            <Matter color={PLOT_COLORS.teal} glow={1} of="light" />
          </mesh>
        ) : null}
        <ThreeLabel
          color={PLOT_COLORS.teal}
          position={[
            middle[0] - Math.sin(between) * (ARC + 0.13),
            middle[1] + Math.cos(between) * (ARC + 0.13),
            0,
          ]}
        >
          <InlineMath math="\theta" />
        </ThreeLabel>
      </CameraBounds>
    </group>
  );
}
