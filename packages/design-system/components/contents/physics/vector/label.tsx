import { ThreeLabel } from "@repo/design-system/components/three/label";
import { useDark } from "@repo/design-system/components/three/stage/context";
import { getColor } from "@repo/design-system/lib/color";
import type { ReactNode } from "react";

/** The plate's colour in each theme: the near white and near black of a card. */
const LIGHT_CARD = getColor("WHITE");
const DARK_CARD = getColor("ZINC", 950);

/** How wide the plate of card colour round each glyph is drawn, as a share of the letters' size. */
const PLATE = 0.42;

/**
 * A label of a vector lab drawn over open land, water or sky: its letters at
 * `size` metres, set on a broad plate of the card's colour round every
 * glyph, so the text keeps at least AA contrast over any ground, sea or
 * arrow behind it in both themes.
 *
 * @param anchor - Which side of the label stands at `position`: its middle, or the end of its left or its right side
 * @param color - The label's ink, the colour of what it names
 * @param size - The size of its letters, in metres
 * @param position - Where it stands in the scene
 */
export function VectorLabel({
  anchor = "center",
  children,
  color,
  position,
  size,
}: {
  readonly anchor?: "center" | "left" | "right";
  readonly children: ReactNode;
  readonly color: string;
  readonly position: readonly [number, number, number];
  readonly size: number;
}) {
  const dark = useDark();

  return (
    <ThreeLabel
      anchorX={anchor}
      color={color}
      fontSize={size}
      outlineColor={dark ? DARK_CARD : LIGHT_CARD}
      outlineWidth={size * PLATE}
      position={position}
    >
      {children}
    </ThreeLabel>
  );
}
