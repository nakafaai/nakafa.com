import { Line } from "@react-three/drei";
import { Array as Arr } from "effect";

/**
 * A clean teaching guide line in 3D space, solid or dashed, owned by the
 * engine so lab modules never import bare drei line primitives directly.
 * With `depthTest` off it is drawn over everything in the scene, for a line
 * the reader must see through a solid body, such as a radius drawn from a
 * planet's centre.
 */
export function GuideLine({
  color,
  dashed = false,
  dashSize = 0.09,
  depthTest = true,
  gapSize = 0.07,
  lineWidth = 2,
  opacity = 1,
  points,
}: {
  readonly color: string;
  readonly dashed?: boolean;
  readonly dashSize?: number;
  readonly depthTest?: boolean;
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
      depthTest={depthTest}
      gapSize={gapSize}
      lineWidth={lineWidth}
      opacity={opacity}
      points={Arr.map(points, ([x, y, z]): [number, number, number] => [
        x,
        y,
        z,
      ])}
      renderOrder={depthTest ? 0 : 3}
      transparent={opacity < 1}
    />
  );
}
