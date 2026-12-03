import { useLabelInk } from "@repo/design-system/components/contents/biology/cell/parts";
import { InlineMath } from "@repo/design-system/components/markdown/math";
import { CameraControls } from "@repo/design-system/components/three/camera/controls";
import { CameraBounds } from "@repo/design-system/components/three/camera/framing";
import { ThreeLabel } from "@repo/design-system/components/three/label";
import {
  MICROSCOPE_BOUNDS,
  STAGE,
} from "@repo/design-system/components/three/optic/compound";
import { CompoundMicroscope } from "@repo/design-system/components/three/optic/microscope";
import type { ReactNode } from "react";

/**
 * A school compound microscope at real size on the laboratory bench, framed
 * cleanly to fill the viewport, with the active objective's magnification
 * labelled beside the nosepiece.
 */
export function MicroscopeStand({
  children,
  objective,
}: {
  readonly children: ReactNode;
  readonly objective: number;
}) {
  const ink = useLabelInk();

  return (
    <group>
      <CameraControls
        cameraPosition={[0.38, 0.42, 0.56]}
        cameraTarget={[0, 0.18, 0]}
        fov={36}
        framing="content"
        maxDistance={1.3}
        minDistance={0.15}
      />
      <CameraBounds bounds={MICROSCOPE_BOUNDS}>
        <CompoundMicroscope>{children}</CompoundMicroscope>
        <ThreeLabel
          color={ink}
          fontSize="compact"
          position={[-0.085, STAGE.top + 0.06, 0.035]}
        >
          <InlineMath math={`\\times ${objective}`} />
        </ThreeLabel>
      </CameraBounds>
    </group>
  );
}
