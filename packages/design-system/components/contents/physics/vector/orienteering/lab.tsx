import type {
  Marks,
  View,
} from "@repo/design-system/components/contents/physics/vector/orienteering/marks";
import {
  MarksSchema,
  shownVector,
  ViewSchema,
} from "@repo/design-system/components/contents/physics/vector/orienteering/marks";
import { CourseScene } from "@repo/design-system/components/contents/physics/vector/orienteering/scene";
import { useQuantity } from "@repo/design-system/components/contents/simulation/quantity";
import { InlineMath } from "@repo/design-system/components/markdown/math";
import { CameraControls } from "@repo/design-system/components/three/camera/controls";
import { threeSceneFrameVariants } from "@repo/design-system/components/three/scene";
import { ScienceStage } from "@repo/design-system/components/three/stage";
import {
  ToggleGroup,
  ToggleGroupItem,
} from "@repo/design-system/components/ui/toggle-group";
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
import { PLOT_COLORS } from "@repo/design-system/lib/plot";
import { Array as Arr, Schema } from "effect";
import type { ReactNode } from "react";
import { Suspense, useMemo, useState } from "react";

interface OrienteeringMapVectorLabProps {
  description: NonNullable<ReactNode>;
  labels: {
    angle: ReactNode;
    chooseView: string;
    east: ReactNode;
    north: ReactNode;
    size: ReactNode;
    viewLabel: string;
    views: Record<View, ReactNode>;
  };
  /** The checkpoints A, B and C, in metres east and north of the start O. */
  marks: Marks;
  title: NonNullable<ReactNode>;
  /** The views the card offers, in order; every view when left out. */
  views?: readonly View[];
}

/**
 * An orienteering course in a park seen by a drone, with the start O in a
 * fuchsia triangle and the controls A, B and C in teal, amber and pink
 * rings. The learner switches the arrow drawn over the grass: the vector
 * from A to B, its opposite from B to A, the same vector drawn from C, or A
 * to B as the position of B minus the position of A. The card reads the
 * components, the length and the direction of the vector shown.
 */
export function OrienteeringMapVectorLab({
  description,
  labels,
  marks: given,
  title,
  views = ViewSchema.literals,
}: OrienteeringMapVectorLabProps) {
  const quantity = useQuantity();
  const marks = useMemo(() => Schema.decodeSync(MarksSchema)(given), [given]);
  const [view, setView] = useState<View>(views[0] ?? "forward");
  const isView = Schema.is(ViewSchema);
  const { vector } = shownVector(marks, view);

  return (
    <VisualCard
      onReset={() => {
        setView(views[0] ?? "forward");
      }}
    >
      <VisualCardHeader description={description} title={title} />
      <VisualCardToolbar>
        <ToggleGroup
          aria-label={labels.chooseView}
          gridColumns={views.length > 3 ? "4" : "3"}
          onValueChange={(value) => {
            if (isView(value)) {
              setView(value);
            }
          }}
          type="single"
          value={view}
          variant="outline"
        >
          {Arr.map(views, (option) => (
            <ToggleGroupItem key={option} value={option}>
              {labels.views[option]}
            </ToggleGroupItem>
          ))}
        </ToggleGroup>
      </VisualCardToolbar>
      <VisualCardBody
        aria-label={labels.viewLabel}
        className={threeSceneFrameVariants()}
        render={<section />}
      >
        <ScienceStage reach={150} setting="field">
          <Suspense fallback={null}>
            <CameraControls
              cameraPosition={[0, 190, 110]}
              cameraTarget={[0, 0, 0]}
              fov={30}
              framing="content"
              maxPolarAngle={Math.PI / 2 - 0.3}
            />
            <CourseScene marks={marks} view={view} />
          </Suspense>
        </ScienceStage>
      </VisualCardBody>
      <VisualCardSceneActions />
      <VisualCardFooter>
        <VisualCardFacts>
          <VisualFactTabular
            label={labels.east}
            value={<InlineMath math={quantity(vector.east, "\\text{ m}", 1)} />}
          />
          <VisualFactTabular
            label={labels.north}
            value={
              <InlineMath math={quantity(vector.north, "\\text{ m}", 1)} />
            }
          />
          <VisualFactTabular
            label={labels.size}
            value={
              <span style={{ color: PLOT_COLORS.violet }}>
                <InlineMath math={quantity(vector.size, "\\text{ m}", 1)} />
              </span>
            }
          />
          <VisualFactTabular
            label={labels.angle}
            value={<InlineMath math={quantity(vector.angle, "^\\circ", 1)} />}
          />
        </VisualCardFacts>
      </VisualCardFooter>
    </VisualCard>
  );
}
