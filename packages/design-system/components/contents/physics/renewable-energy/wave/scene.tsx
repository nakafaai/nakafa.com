import { useFrame } from "@react-three/fiber";
import { useLabelInk } from "@repo/design-system/components/contents/biology/cell/parts";
import type { Sea } from "@repo/design-system/components/contents/physics/renewable-energy/wave/swell";
import {
  SEA_STATES,
  surfaceHeight,
  wavelength,
} from "@repo/design-system/components/contents/physics/renewable-energy/wave/swell";
import { useSimulationClock } from "@repo/design-system/components/contents/simulation/clock";
import { useQuantity } from "@repo/design-system/components/contents/simulation/quantity";
import { InlineMath } from "@repo/design-system/components/markdown/math";
import { ArrowHelper } from "@repo/design-system/components/three/arrow";
import { CameraControls } from "@repo/design-system/components/three/camera/controls";
import { CameraBounds } from "@repo/design-system/components/three/camera/framing";
import { WaveBuoy } from "@repo/design-system/components/three/energy/buoy";
import { OceanSwell } from "@repo/design-system/components/three/energy/ocean";
import { ThreeLabel } from "@repo/design-system/components/three/label";
import { PLOT_COLORS } from "@repo/design-system/lib/plot";
import { useCallback, useMemo, useRef } from "react";
import type { Group } from "three";

/** How many times taller than true the waves are drawn, so a 1 m wave reads across 320 m of sea. */
const HEIGHT_STRETCH = 4;

/** Where the buoy is moored: along the waves' travel, and nearer the camera than the marks. */
const BUOY_AT = [18, 0, 46] as const;

/** How far in front of the middle of the view the wave's marks stand, toward the camera. */
const MARKS_Z = 10;

/** The foam each sea throws off its crests. */
const FOAM = { calm: 0, moderate: 0.05, rough: 0.25 } as const;

/**
 * What the camera keeps in frame for a sea: a wavelength each side of the
 * middle, where the marks travel, from the trough to above the crests.
 */
function frameFor(length: number, crest: number) {
  return {
    x: { max: length * 1.05, min: -length * 1.05 },
    y: { max: crest + 10, min: -crest },
    z: { max: MARKS_Z, min: -MARKS_Z },
  } as const;
}

/**
 * A wave-energy buoy riding a regular swell on the open sea, the wave height
 * drawn four times true. The buoy heaves and pitches on the passing waves; a
 * mark between two crests reads the wavelength and one from a trough to the
 * crest's level reads the wave height, and both travel with the waves.
 *
 * @param sea - The sea state
 */
export function WaveScene({ sea }: { readonly sea: Sea }) {
  const { advance } = useSimulationClock(0);
  const time = useRef(0);
  const buoy = useRef<Group>(null);
  const marks = useRef<Group>(null);
  const measure = useQuantity();
  const ink = useLabelInk();
  const { height, period } = SEA_STATES[sea];
  const length = wavelength(sea);
  const crest = (height / 2) * HEIGHT_STRETCH;
  const readTime = useCallback(() => time.current, []);
  const frame = useMemo(() => frameFor(length, crest), [crest, length]);

  useFrame((_, delta) => {
    time.current = advance(delta);
    const now = time.current;
    if (buoy.current) {
      const rise = surfaceHeight(sea, BUOY_AT[0], now) * HEIGHT_STRETCH;
      const ahead = surfaceHeight(sea, BUOY_AT[0] + 2, now) * HEIGHT_STRETCH;
      buoy.current.position.y = rise;
      buoy.current.rotation.z = Math.atan2(ahead - rise, 2) * 0.6;
    }
    if (marks.current) {
      const travelled = ((now / period) * length) % length;
      marks.current.position.x = travelled - length;
    }
  });

  return (
    <group>
      <CameraControls
        cameraPosition={[110, 46, 190]}
        cameraTarget={[0, 2, 0]}
        fov={30}
        framing="content"
        maxDistance={420}
        maxPolarAngle={Math.PI / 2 - 0.03}
        minDistance={60}
      />
      <CameraBounds bounds={frame}>
        <group position={BUOY_AT} ref={buoy}>
          <WaveBuoy />
        </group>
      </CameraBounds>
      <CameraBounds exclude>
        <OceanSwell
          foam={FOAM[sea]}
          height={height * HEIGHT_STRETCH}
          length={length}
          period={period}
          time={readTime}
        />
        <group position={[-length, 0, MARKS_Z]} ref={marks}>
          <group position={[0, crest + 4, 0]}>
            <ArrowHelper
              arrowSize={3}
              color={PLOT_COLORS.teal}
              from={[length / 2, 0, 0]}
              lineWidth={3}
              to={[0, 0, 0]}
            />
            <ArrowHelper
              arrowSize={3}
              color={PLOT_COLORS.teal}
              from={[length / 2, 0, 0]}
              lineWidth={3}
              to={[length, 0, 0]}
            />
            <ThreeLabel
              anchorY="bottom"
              color={ink}
              position={[length / 2, 2, 0]}
            >
              <InlineMath
                math={`\\lambda=${measure(length, "\\text{ m}", 0)}`}
              />
            </ThreeLabel>
          </group>
          <group position={[length / 2, 0, 0]}>
            <ArrowHelper
              arrowSize={2}
              color={PLOT_COLORS.orange}
              from={[0, 0, 0]}
              lineWidth={3}
              to={[0, crest, 0]}
            />
            <ArrowHelper
              arrowSize={2}
              color={PLOT_COLORS.orange}
              from={[0, 0, 0]}
              lineWidth={3}
              to={[0, -crest, 0]}
            />
            <ThreeLabel
              anchorX="left"
              color={ink}
              position={[4, crest * 0.4, 0]}
            >
              <InlineMath math={`H=${measure(height, "\\text{ m}", 0)}`} />
            </ThreeLabel>
          </group>
        </group>
      </CameraBounds>
    </group>
  );
}
