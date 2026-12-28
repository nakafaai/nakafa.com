import { VoyageScene } from "@repo/design-system/components/contents/physics/vector/bearing/scene";
import type { Course } from "@repo/design-system/components/contents/physics/vector/bearing/voyage";
import {
  CoursesSchema,
  voyageDisplacement,
} from "@repo/design-system/components/contents/physics/vector/bearing/voyage";
import { useQuantity } from "@repo/design-system/components/contents/simulation/quantity";
import { InlineMath } from "@repo/design-system/components/markdown/math";
import { CameraControls } from "@repo/design-system/components/three/camera/controls";
import { threeSceneFrameVariants } from "@repo/design-system/components/three/scene";
import { ScienceStage } from "@repo/design-system/components/three/stage";
import {
  VisualCard,
  VisualCardBody,
  VisualCardFacts,
  VisualCardFooter,
  VisualCardHeader,
  VisualCardToolbar,
} from "@repo/design-system/components/visual/card";
import { VisualFactTabular } from "@repo/design-system/components/visual/fact";
import { VisualCardSceneActions } from "@repo/design-system/components/visual/scene";
import { VisualSlider } from "@repo/design-system/components/visual/slider";
import { PLOT_COLORS } from "@repo/design-system/lib/plot";
import { Array as Arr, Schema } from "effect";
import type { ReactNode } from "react";
import { Suspense, useMemo, useState } from "react";

interface ShipBearingComponentLabProps {
  /** The legs of the voyage, distances in km and bearings in degrees; the learner turns the last leg's bearing. */
  courses: readonly [Course, ...Course[]];
  description: NonNullable<ReactNode>;
  labels: {
    bearing: ReactNode;
    bearingName: string;
    direction: ReactNode;
    distance: ReactNode;
    east: ReactNode;
    north: ReactNode;
    viewLabel: string;
  };
  title: NonNullable<ReactNode>;
}

/**
 * A boat leaves its harbour buoy in legs, each a distance on a compass
 * bearing. The learner turns the bearing of the last leg, measured
 * clockwise from north: the east component takes the sine and the north
 * component the cosine, and both take the sign of the quadrant the boat
 * heads into. The card adds the legs by components into the displacement
 * from the harbour.
 */
export function ShipBearingComponentLab({
  courses: plan,
  description,
  labels,
  title,
}: ShipBearingComponentLabProps) {
  const quantity = useQuantity();
  const decoded = useMemo(() => Schema.decodeSync(CoursesSchema)(plan), [plan]);
  const lastIndex = decoded.length - 1;
  const [bearing, setBearing] = useState(decoded[lastIndex]?.bearing ?? 0);
  const courses = Arr.map(decoded, (course, index) =>
    index === lastIndex ? { ...course, bearing } : course
  );
  const moved = voyageDisplacement(courses);

  return (
    <VisualCard
      onReset={() => {
        setBearing(decoded[lastIndex]?.bearing ?? 0);
      }}
    >
      <VisualCardHeader description={description} title={title} />
      <VisualCardToolbar>
        <VisualSlider
          heading={labels.bearing}
          label={labels.bearingName}
          max={359}
          min={0}
          onValueChange={setBearing}
          readout={<InlineMath math={quantity(bearing, "^\\circ", 0)} />}
          step={1}
          value={bearing}
        />
      </VisualCardToolbar>
      <VisualCardBody
        aria-label={labels.viewLabel}
        className={threeSceneFrameVariants()}
        render={<section />}
      >
        <ScienceStage frameloop="always" reach={450} setting="sky">
          <Suspense fallback={null}>
            <CameraControls
              cameraPosition={[0, 1500, 0.01]}
              cameraTarget={[0, 0, 0]}
              enableRotate={false}
              fov={12}
              framing="content"
            />
            <VoyageScene courses={courses} />
          </Suspense>
        </ScienceStage>
      </VisualCardBody>
      <VisualCardSceneActions />
      <VisualCardFooter>
        <VisualCardFacts>
          <VisualFactTabular
            label={labels.east}
            value={
              <span style={{ color: PLOT_COLORS.teal }}>
                <InlineMath math={quantity(moved.east, "\\text{ km}", 2)} />
              </span>
            }
          />
          <VisualFactTabular
            label={labels.north}
            value={
              <span style={{ color: PLOT_COLORS.amber }}>
                <InlineMath math={quantity(moved.north, "\\text{ km}", 2)} />
              </span>
            }
          />
          <VisualFactTabular
            label={labels.distance}
            value={
              <span style={{ color: PLOT_COLORS.violet }}>
                <InlineMath math={quantity(moved.size, "\\text{ km}", 2)} />
              </span>
            }
          />
          <VisualFactTabular
            label={labels.direction}
            value={<InlineMath math={quantity(moved.bearing, "^\\circ", 1)} />}
          />
        </VisualCardFacts>
      </VisualCardFooter>
    </VisualCard>
  );
}
