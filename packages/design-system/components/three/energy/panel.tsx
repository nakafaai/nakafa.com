import {
  busbarShares,
  cellPlaces,
  laminateSize,
  PANEL,
  panelSize,
} from "@repo/design-system/components/three/energy/cells";
import { Sweep } from "@repo/design-system/components/three/form/part";
import { Matter } from "@repo/design-system/components/three/matter/material";
import { useStage } from "@repo/design-system/components/three/stage/context";
import { getColor } from "@repo/design-system/lib/color";
import { MACHINE_COLORS } from "@repo/design-system/lib/material/machine";
import { MATTER_COLORS } from "@repo/design-system/lib/material/matter";
import { SOLAR_COLORS } from "@repo/design-system/lib/material/solar";
import { Array as Arr } from "effect";
import { useEffect, useMemo } from "react";
import { CanvasTexture, SRGBColorSpace } from "three";

/** How many pixels the laminate's picture has across its width, by the stage's tier. */
const PICTURE_WIDTH = { full: 1024, light: 768, low: 512, plain: 512 } as const;

/** The thickness of the glass and cells laminated together. */
const LAMINATE = 0.004;

/** The outline of one pseudo-square cell, its four corners cut where the round ingot showed. */
function traceCell(
  context: CanvasRenderingContext2D,
  x: number,
  y: number,
  side: number,
  cut: number
) {
  context.beginPath();
  context.moveTo(x + cut, y);
  context.lineTo(x + side - cut, y);
  context.lineTo(x + side, y + cut);
  context.lineTo(x + side, y + side - cut);
  context.lineTo(x + side - cut, y + side);
  context.lineTo(x + cut, y + side);
  context.lineTo(x, y + side - cut);
  context.lineTo(x, y + cut);
  context.closePath();
}

/**
 * Paints the laminate as a camera sees it through the glass: the white
 * backsheet, sixty cells with their faint crystal sheen, the silver fingers
 * and busbars printed on each, and the ribbons that string each column of
 * cells together. Returns the colour and how metallic each pixel is.
 */
function paintLaminate(wide: number) {
  const { length, width } = laminateSize();
  const high = Math.round((wide * length) / width);
  const pixel = wide / width;
  const color = document.createElement("canvas");
  const metal = document.createElement("canvas");
  color.width = wide;
  color.height = high;
  metal.width = wide;
  metal.height = high;
  const paint = color.getContext("2d");
  const shine = metal.getContext("2d");
  if (paint === null || shine === null) {
    return { color, metal };
  }
  paint.fillStyle = MACHINE_COLORS.backsheet;
  paint.fillRect(0, 0, wide, high);
  shine.fillStyle = getColor("BLACK");
  shine.fillRect(0, 0, wide, high);
  const side = PANEL.cell * pixel;
  const cut = PANEL.chamfer * pixel;
  const bar = Math.max(1, 0.0012 * pixel);
  const bars = busbarShares();
  Arr.forEach(cellPlaces(), (place) => {
    const x = place.u * wide;
    const y = place.v * high;
    const sheen = paint.createLinearGradient(x, y, x + side, y + side);
    sheen.addColorStop(0, SOLAR_COLORS.cell);
    sheen.addColorStop(
      0.5 + 0.08 * Math.sin(place.row * 1.7 + place.column),
      SOLAR_COLORS.sheen
    );
    sheen.addColorStop(1, SOLAR_COLORS.cell);
    traceCell(paint, x, y, side, cut);
    paint.fillStyle = sheen;
    paint.fill();
    paint.save();
    paint.clip();
    paint.globalAlpha = 0.18;
    paint.fillStyle = SOLAR_COLORS.silver;
    for (
      let finger = y + 2;
      finger < y + side;
      finger += Math.max(3, side / 60)
    ) {
      paint.fillRect(x, finger, side, 0.6);
    }
    paint.restore();
    paint.fillStyle = SOLAR_COLORS.silver;
    shine.fillStyle = getColor("WHITE");
    Arr.forEach(bars, (share) => {
      const across = x + share * side - bar / 2;
      const gapBefore = place.row === 0 ? 0 : PANEL.gap * pixel;
      const gapAfter = place.row === PANEL.rows - 1 ? 0 : PANEL.gap * pixel;
      paint.fillRect(
        across,
        y - gapBefore / 2,
        bar,
        side + (gapBefore + gapAfter) / 2
      );
      shine.fillRect(
        across,
        y - gapBefore / 2,
        bar,
        side + (gapBefore + gapAfter) / 2
      );
    });
  });
  const ends = [
    PANEL.border * pixel * 0.45,
    high - PANEL.border * pixel * 0.45,
  ];
  Arr.forEach(ends, (end) => {
    paint.fillRect(
      PANEL.border * pixel,
      end - bar,
      wide - 2 * PANEL.border * pixel,
      bar * 2
    );
    shine.fillRect(
      PANEL.border * pixel,
      end - bar,
      wide - 2 * PANEL.border * pixel,
      bar * 2
    );
  });
  return { color, metal };
}

/** The laminate's colour and metal maps, painted once for the stage's tier and freed with the panel. */
function useLaminateMaps() {
  const { tier } = useStage();
  const maps = useMemo(() => {
    const painted = paintLaminate(PICTURE_WIDTH[tier]);
    const color = new CanvasTexture(painted.color);
    color.colorSpace = SRGBColorSpace;
    color.anisotropy = 8;
    const metal = new CanvasTexture(painted.metal);
    metal.anisotropy = 8;
    return { map: color, metalnessMap: metal };
  }, [tier]);
  useEffect(
    () => () => {
      maps.map.dispose();
      maps.metalnessMap.dispose();
    },
    [maps]
  );
  return maps;
}

/** The anodised aluminium of the frame and the rails. */
function Frame() {
  return <Matter color={MATTER_COLORS.aluminium} of="anodised" />;
}

/**
 * One crystalline silicon solar panel, a 60-cell module about 1 m by 1.65 m:
 * sixty monocrystalline cells strung by silver busbars on a white backsheet,
 * under tempered glass that mirrors the sky, in an anodised aluminium frame,
 * with its junction box and leads on the back. It lies with its glass facing
 * up (+y), its width across x and its length along z, and the back of its
 * frame on y = 0, so it sits on whatever rails or roof hooks carry it.
 */
export function SolarPanel() {
  const maps = useLaminateMaps();
  const { length, width } = panelSize();
  const laminate = laminateSize();
  const face = PANEL.depth - 0.003;

  return (
    <group>
      <mesh castShadow position={[0, face - LAMINATE / 2, 0]} receiveShadow>
        <boxGeometry args={[laminate.width, LAMINATE, laminate.length]} />
        <meshPhysicalMaterial
          clearcoat={1}
          clearcoatRoughness={0.04}
          metalness={0.9}
          roughness={0.32}
          {...maps}
        />
      </mesh>
      {Arr.map([-1, 1] as const, (side) => (
        <group key={side}>
          <mesh
            castShadow
            position={[side * (width / 2 - PANEL.rim / 2), PANEL.depth / 2, 0]}
            receiveShadow
          >
            <boxGeometry args={[PANEL.rim, PANEL.depth, length]} />
            <Frame />
          </mesh>
          <mesh
            castShadow
            position={[0, PANEL.depth / 2, side * (length / 2 - PANEL.rim / 2)]}
            receiveShadow
          >
            <boxGeometry
              args={[width - 2 * PANEL.rim, PANEL.depth, PANEL.rim]}
            />
            <Frame />
          </mesh>
        </group>
      ))}
      <mesh position={[0, 0.012, 0]} receiveShadow>
        <boxGeometry args={[laminate.width, 0.002, laminate.length]} />
        <Matter color={MACHINE_COLORS.backsheet} of="plastic" />
      </mesh>
      <group position={[0, 0.011, -length / 2 + 0.16]}>
        <mesh castShadow position={[0, -0.011, 0]}>
          <boxGeometry args={[0.12, 0.022, 0.09]} />
          <Matter color={MATTER_COLORS.bakelite} of="plastic" />
        </mesh>
        {Arr.map([-1, 1] as const, (side) => (
          <mesh castShadow key={side}>
            <Sweep
              ends="round"
              path={[
                [side * 0.04, -0.012, 0.045],
                [side * 0.09, -0.02, 0.12],
                [side * 0.2, -0.016, 0.2],
              ]}
              radius={0.0035}
            />
            <Matter of="rubber" />
          </mesh>
        ))}
      </group>
    </group>
  );
}
