import { MILLIMETRE } from "@repo/design-system/components/three/instrument/scale";
import { Matter } from "@repo/design-system/components/three/matter/material";
import { INSTRUMENT_COLORS } from "@repo/design-system/lib/material/instrument";
import { Array as Arr } from "effect";
import { useEffect, useMemo } from "react";
import { ExtrudeGeometry, Path, Shape } from "three";

/** How thick the acrylic sheet is, and how wide the band round its window, in millimetres. */
const SHEET = { band: 20, thick: 3 } as const;

/** The radius the corners of the sheet and of its window are rounded to, in millimetres. */
const ROUND = 2.4;

/**
 * The outline of a right triangle with its right angle at the origin, its
 * legs `size` long along -x and +y, each corner rounded.
 */
function corners(size: number, inset: number) {
  const slant = inset * (1 + Math.SQRT2);
  return [
    [-inset, inset],
    [-size + slant, inset],
    [-inset, size - slant],
  ] as const;
}

/** A closed outline through `points` with each corner rounded by `round`. */
function rounded<T extends Path>(
  path: T,
  points: ReturnType<typeof corners>,
  round: number
) {
  const count = points.length;
  Arr.forEach(points, (point, index) => {
    const before = points[(index + count - 1) % count] ?? point;
    const after = points[(index + 1) % count] ?? point;
    const toward = (to: readonly [number, number]) => {
      const length = Math.hypot(to[0] - point[0], to[1] - point[1]);
      return [
        point[0] + ((to[0] - point[0]) * round) / length,
        point[1] + ((to[1] - point[1]) * round) / length,
      ] as const;
    };
    const enter = toward(before);
    const leave = toward(after);
    if (index === 0) {
      path.moveTo(enter[0], enter[1]);
    } else {
      path.lineTo(enter[0], enter[1]);
    }
    path.quadraticCurveTo(point[0], point[1], leave[0], leave[1]);
  });
  path.closePath();
  return path;
}

/**
 * A clear acrylic 45 degree set square `size` millimetres along each leg,
 * with a window cut through its middle and its corners rounded, standing
 * upright with its right angle at the origin: one leg runs along -x on the
 * bench or on what it rests on, the other up +y against a rule, and its
 * face looks toward +z, 3 mm thick.
 *
 * @param size - How long each leg is, in millimetres
 */
export function SetSquare({ size }: { readonly size: number }) {
  const geometry = useMemo(() => {
    const outline = rounded(new Shape(), corners(size, 0), ROUND);
    outline.holes = [rounded(new Path(), corners(size, SHEET.band), ROUND * 2)];
    return new ExtrudeGeometry(outline, {
      bevelEnabled: true,
      bevelSegments: 2,
      bevelSize: 0.4,
      bevelThickness: 0.4,
      curveSegments: 6,
      depth: SHEET.thick - 0.8,
    });
  }, [size]);

  useEffect(() => () => geometry.dispose(), [geometry]);

  return (
    <group scale={MILLIMETRE}>
      <mesh castShadow geometry={geometry} position={[0, 0, 0.4]}>
        <Matter color={INSTRUMENT_COLORS.crystal} of="glass" opacity={0.35} />
      </mesh>
    </group>
  );
}
