import { MILLIMETRE } from "@repo/design-system/components/three/instrument/scale";
import {
  REAM_SIZE,
  reamEdgeRepeat,
  reamHeight,
  SHEETS_PER_TILE,
} from "@repo/design-system/components/three/instrument/sheets";
import { SurfaceMaterial } from "@repo/design-system/components/three/surface/material";
import { getColor } from "@repo/design-system/lib/color";
import { INSTRUMENT_COLORS } from "@repo/design-system/lib/material/instrument";
import { useEffect, useLayoutEffect, useMemo } from "react";
import {
  CanvasTexture,
  LinearMipmapLinearFilter,
  RepeatWrapping,
  SRGBColorSpace,
} from "three";

/** Texture dimensions for the cut-edge sheet-striation tile. */
const TILE_WIDTH = 128;
const TILE_HEIGHT = 512;

/**
 * Paints `SHEETS_PER_TILE` crisp horizontal cut paper sheet edges onto a
 * vertically tileable canvas texture, alternating subtle pulp brightness and
 * fine dark shadow crevices between adjacent sheets.
 */
function createEdgeTexture() {
  const canvas = document.createElement("canvas");
  canvas.width = TILE_WIDTH;
  canvas.height = TILE_HEIGHT;
  const texture = new CanvasTexture(canvas);
  const context = canvas.getContext("2d");
  if (context === null) {
    return texture;
  }
  const sheetPx = TILE_HEIGHT / SHEETS_PER_TILE;
  context.fillStyle = INSTRUMENT_COLORS.paper;
  context.fillRect(0, 0, TILE_WIDTH, TILE_HEIGHT);

  for (let sheet = 0; sheet < SHEETS_PER_TILE; sheet += 1) {
    const y = sheet * sheetPx;
    const toneShift = (Math.sin(sheet * 2.17 + 0.4) + 1) * 0.5;
    context.fillStyle =
      toneShift > 0.55 ? INSTRUMENT_COLORS.sheet : INSTRUMENT_COLORS.recordCard;
    context.globalAlpha = 0.22 + toneShift * 0.2;
    context.fillRect(0, y, TILE_WIDTH, sheetPx);

    context.fillStyle = getColor("STONE", 600);
    context.globalAlpha = 0.52;
    context.fillRect(0, y, TILE_WIDTH, Math.max(2, sheetPx * 0.14));

    context.fillStyle = getColor("WHITE");
    context.globalAlpha = 0.28;
    context.fillRect(
      0,
      y + Math.max(2, sheetPx * 0.14),
      TILE_WIDTH,
      Math.max(1.5, sheetPx * 0.12)
    );
  }

  texture.wrapS = RepeatWrapping;
  texture.wrapT = RepeatWrapping;
  texture.colorSpace = SRGBColorSpace;
  texture.anisotropy = 8;
  texture.minFilter = LinearMipmapLinearFilter;
  texture.needsUpdate = true;
  return texture;
}

/**
 * A crisp stack (ream) of `sheets` paper sheets, each `sheetThickness` mm
 * thick, standing flush on y = 0 in scene units (`MILLIMETRE` scale). Its
 * right cut edge lies at x = 0 and its front cut edge lies at z = `REAM_SIZE.deep / 2`,
 * aligned cleanly beside a vertical steel rule. Individual sheet seams tile at
 * exact physical `sheetThickness` pitch so a close-up magnifier resolves single
 * sheets against millimetre ticks.
 *
 * @param sheetThickness - Physical thickness of one sheet, in millimetres
 * @param sheets - Exact count of stacked sheets
 */
export function PaperReam({
  sheetThickness,
  sheets,
}: {
  readonly sheetThickness: number;
  readonly sheets: number;
}) {
  const heightMm = reamHeight(sheets, sheetThickness);
  const repeatY = reamEdgeRepeat(heightMm, sheetThickness);
  const edgeTexture = useMemo(createEdgeTexture, []);

  useLayoutEffect(() => {
    edgeTexture.repeat.set(1, repeatY);
    edgeTexture.needsUpdate = true;
  }, [edgeTexture, repeatY]);

  useEffect(() => () => edgeTexture.dispose(), [edgeTexture]);

  return (
    <group scale={MILLIMETRE}>
      <mesh
        castShadow
        position={[-REAM_SIZE.wide / 2, heightMm / 2, 0]}
        receiveShadow
      >
        <boxGeometry args={[REAM_SIZE.wide, heightMm, REAM_SIZE.deep]} />
        <meshStandardMaterial
          color={INSTRUMENT_COLORS.paper}
          map={edgeTexture}
          roughness={0.9}
        />
      </mesh>
      <mesh
        castShadow
        position={[-REAM_SIZE.wide / 2, heightMm + 0.04, 0]}
        receiveShadow
        rotation={[-Math.PI / 2, 0, 0]}
      >
        <planeGeometry args={[REAM_SIZE.wide, REAM_SIZE.deep]} />
        <SurfaceMaterial
          bump={0.35}
          color={INSTRUMENT_COLORS.paper}
          repeat={[2, 1.5]}
          roughness={0.88}
          surface="paper"
        />
      </mesh>
    </group>
  );
}
