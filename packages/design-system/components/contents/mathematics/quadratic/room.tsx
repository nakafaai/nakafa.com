import { InlineMath } from "@repo/design-system/components/markdown/math";
import {
  CoordinateControls,
  CoordinateProvider,
} from "@repo/design-system/components/three/controls";
import { CoordinateSystem } from "@repo/design-system/components/three/coordinates";
import { ThreeLabel } from "@repo/design-system/components/three/label";
import { LineEquation } from "@repo/design-system/components/three/line";
import { Polygon } from "@repo/design-system/components/three/polygon";
import {
  VisualCard,
  VisualCardFacts,
  VisualCardFooter,
  VisualCardHeader,
} from "@repo/design-system/components/visual/card";
import { VisualFactTabular } from "@repo/design-system/components/visual/fact";
import { PLOT_COLORS } from "@repo/design-system/lib/plot";
import { Array as Arr } from "effect";
import type { ReactNode } from "react";
import { useTranslations } from "use-intl";

interface ReadingRoomProblemProps {
  /** What the room asks the reader to find, under its measures. */
  description?: NonNullable<ReactNode>;
  heightLabel: ReactNode;
  widthLabel: ReactNode;
}

const ROOM = [
  { x: -3, y: -2, z: 0 },
  { x: 3, y: -2, z: 0 },
  { x: 3, y: 2, z: 0 },
  { x: -3, y: 2, z: 0 },
];

// The room keeps its exact 6:4 proportions. Each unknown x is illustrated by
// the same schematic square, without assigning x a value from the solution.
const CORNER_SIDE = 0.75;
const CORNERS = [
  { id: "top-left", x: -3, y: 2, dx: 1, dy: -1, color: PLOT_COLORS.fuchsia },
  { id: "top-right", x: 3, y: 2, dx: -1, dy: -1, color: PLOT_COLORS.violet },
  { id: "bottom-left", x: -3, y: -2, dx: 1, dy: 1, color: PLOT_COLORS.amber },
  { id: "bottom-right", x: 3, y: -2, dx: -1, dy: 1, color: PLOT_COLORS.teal },
];

/**
 * Composes the room and its four equal square corners on the shared plane. The footer adds up the corners the
 * figure draws, four squares of side x, without giving x a value.
 */
export function ReadingRoomProblem({
  description,
  heightLabel,
  widthLabel,
}: ReadingRoomProblemProps) {
  const t = useTranslations("Common");
  return (
    <CoordinateProvider>
      <VisualCard className="my-6">
        <VisualCardHeader
          description={description}
          title={
            <>
              {widthLabel} <InlineMath math="\times" /> {heightLabel}
            </>
          }
        />
        <CoordinateSystem cameraPosition={[0, 0, 15]}>
          <LineEquation
            color={PLOT_COLORS.slate}
            points={[...ROOM, ROOM[0]]}
            showPoints={false}
            smooth={false}
          />
          <ThreeLabel
            anchorX="left"
            anchorY="top"
            color={PLOT_COLORS.slate}
            fontSize="diagram"
            gap={0.2}
            position={[0, -2, 0]}
          >
            {widthLabel}
          </ThreeLabel>
          <ThreeLabel
            anchorX="left"
            anchorY="bottom"
            color={PLOT_COLORS.slate}
            fontSize="diagram"
            gap={0.2}
            position={[3, 0, 0]}
          >
            {heightLabel}
          </ThreeLabel>
          {Arr.map(CORNERS, ({ id, x, y, dx, dy, color }) => {
            const insideX = x + dx * CORNER_SIDE;
            const insideY = y + dy * CORNER_SIDE;
            const vertices = [
              { x, y, z: 0 },
              { x: insideX, y, z: 0 },
              { x: insideX, y: insideY, z: 0 },
              { x, y: insideY, z: 0 },
            ];
            return (
              <group key={id}>
                <Polygon color={color} opacity={0.5} vertices={vertices} />
                <LineEquation
                  color={color}
                  points={[...vertices, vertices[0]]}
                  showPoints={false}
                  smooth={false}
                />
                <ThreeLabel
                  anchorX={dx > 0 ? "right" : "left"}
                  color={color}
                  fontSize="diagram"
                  gap={0.15}
                  position={[x, (y + insideY) / 2, 0]}
                >
                  <InlineMath math="x" />
                </ThreeLabel>
                <ThreeLabel
                  anchorY={dy > 0 ? "top" : "bottom"}
                  color={color}
                  fontSize="diagram"
                  gap={0.15}
                  position={[(x + insideX) / 2, y, 0]}
                >
                  <InlineMath math="x" />
                </ThreeLabel>
              </group>
            );
          })}
        </CoordinateSystem>
        <p className="sr-only">
          {widthLabel} <InlineMath math="\times" /> {heightLabel};{" "}
          <InlineMath math="4x^2" />.
        </p>
        <CoordinateControls />
        <VisualCardFooter>
          <VisualCardFacts>
            <VisualFactTabular
              label={t("corners")}
              value={<InlineMath math="4 \times x^2 = 4x^2" />}
            />
          </VisualCardFacts>
        </VisualCardFooter>
      </VisualCard>
    </CoordinateProvider>
  );
}
