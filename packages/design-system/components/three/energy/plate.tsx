import { ThreeLabel } from "@repo/design-system/components/three/label";
import { getColor } from "@repo/design-system/lib/color";
import type { ReactNode } from "react";

/** The smallest the letters of a reading plate are drawn, in CSS pixels. */
const PLATE_LETTERS = 16;

/**
 * A reading on a plate beside the model: the letters on a card-coloured plate
 * with a hairline edge, so they read at a glance over any scenery, never
 * smaller than 16 px. Several readings in one plate stack in a column.
 *
 * @example
 * <ReadingPlate fontSize={0.02} position={[0.1, 0.3, 0]}>
 *   <InlineMath math="T=100^\circ\text{C}" />
 * </ReadingPlate>
 *
 * @param anchorX - Which side of the plate stands on `position`
 * @param anchorY - Which edge of the plate stands on `position`
 * @param children - The readings on the plate
 * @param fontSize - How tall the letters are in the scene, in metres
 * @param position - Where the plate stands in the scene
 */
export function ReadingPlate({
  anchorX = "left",
  anchorY = "middle",
  children,
  fontSize,
  position,
}: {
  readonly anchorX?: "center" | "left" | "right";
  readonly anchorY?: "bottom" | "middle" | "top";
  readonly children: ReactNode;
  readonly fontSize: number;
  readonly position: readonly [number, number, number];
}) {
  return (
    <ThreeLabel
      anchorX={anchorX}
      anchorY={anchorY}
      color={getColor("SLATE", 800)}
      fontSize={fontSize}
      minimumFontSize={PLATE_LETTERS}
      position={position}
    >
      <span className="bg-card flex flex-col gap-1 rounded-md border px-2 py-1 shadow-sm">
        {children}
      </span>
    </ThreeLabel>
  );
}
