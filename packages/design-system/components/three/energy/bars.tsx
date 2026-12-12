import { RoundedBox } from "@react-three/drei";
import { Matter } from "@repo/design-system/components/three/matter/material";
import { Array as Arr } from "effect";

/** How thick each column is, as a share of the gap from one to the next. */
const THICK = 0.62;

/**
 * Columns of coloured acrylic standing side by side on y = 0 along +x, as a
 * bar chart built on the bench beside what it measures: one column for each
 * of `values`, as tall as its value times `scale`, in the colour the
 * lesson's readout gives that quantity, each `pitch` from the next. A column
 * may stand on another's top, for a quantity made of parts.
 *
 * @example
 * <Bars columns={[{ color: amber, value: 5 }, { color: teal, value: 4.5 }]} pitch={0.05} scale={0.03} />
 *
 * @param columns - Each column's colour, its value, and the value it stands on
 * @param pitch - How far apart the columns stand, in scene units
 * @param scale - How tall one unit of value stands, in scene units
 */
export function Bars({
  columns,
  pitch,
  scale,
}: {
  readonly columns: readonly {
    readonly color: string;
    readonly from?: number;
    readonly slot?: number;
    readonly value: number;
  }[];
  readonly pitch: number;
  readonly scale: number;
}) {
  const thick = pitch * THICK;

  return (
    <group>
      {Arr.map(columns, (column, index) => {
        const tall = Math.max(column.value * scale, 0.0005);
        const base = (column.from ?? 0) * scale;
        const slot = column.slot ?? index;
        return (
          <RoundedBox
            args={[thick, tall, thick]}
            castShadow
            key={`${slot}:${base}`}
            position={[slot * pitch, base + tall / 2, 0]}
            radius={Math.min(thick * 0.08, tall / 2)}
            receiveShadow
            smoothness={3}
          >
            <Matter color={column.color} glow={0.35} of="plastic" />
          </RoundedBox>
        );
      })}
    </group>
  );
}
