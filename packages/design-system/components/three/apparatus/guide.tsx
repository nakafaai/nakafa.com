import { Line } from "@react-three/drei";
import { Array as Arr } from "effect";

/**
 * A clean teaching guide line in 3D space, solid or dashed, owned by the
 * engine so lab modules never import bare drei line primitives directly.
 */
export function GuideLine({
  color,
  dashed = false,
  dashSize = 0.09,
  gapSize = 0.07,
  lineWidth = 2,
  opacity = 1,
  points,
}: {
  readonly color: string;
  readonly dashed?: boolean;
  readonly dashSize?: number;
  readonly gapSize?: number;
  readonly lineWidth?: number;
  readonly opacity?: number;
  readonly points: readonly (readonly [number, number, number])[];
}) {
  return (
    <Line
      color={color}
      dashed={dashed}
      dashSize={dashSize}
      gapSize={gapSize}
      lineWidth={lineWidth}
      opacity={opacity}
      points={Arr.map(points, ([x, y, z]): [number, number, number] => [
        x,
        y,
        z,
      ])}
      transparent={opacity < 1}
    />
  );
}
