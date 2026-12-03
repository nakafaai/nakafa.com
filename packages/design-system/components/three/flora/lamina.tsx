import { Blobs } from "@repo/design-system/components/three/flora/blobs";
import type { LaminaLayer } from "@repo/design-system/components/three/flora/mesophyll";
import {
  growLamina,
  LAYERS,
} from "@repo/design-system/components/three/flora/mesophyll";
import { FLORA_COLORS } from "@repo/design-system/lib/material/flora";
import { FOLIAGE_COLORS } from "@repo/design-system/lib/material/foliage";
import { useEffect, useMemo } from "react";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";

const BLOCK = { depth: 0.8, seed: 3, stoma: 0.4, vein: 0.2, width: 1.64 };

/** A leaf blade cut open to expose its epidermis, mesophyll, vein and stoma. */
export function LeafSection({
  activeLayer,
  focusY,
}: {
  readonly activeLayer: LaminaLayer;
  readonly focusY: number;
}) {
  const leaf = useMemo(() => growLamina(BLOCK), []);
  const film = useMemo(
    () =>
      new RoundedBoxGeometry(
        BLOCK.width + 0.01,
        LAYERS.top - LAYERS.cuticle,
        BLOCK.depth + 0.01,
        3,
        0.016
      ),
    []
  );
  useEffect(() => () => film.dispose(), [film]);

  return (
    <group>
      {/* The waxy cuticle: a clear film over the upper face */}
      <mesh
        castShadow
        geometry={film}
        position={[0, (LAYERS.cuticle + LAYERS.top) / 2, 0]}
      >
        <meshPhysicalMaterial
          clearcoat={1}
          clearcoatRoughness={0.06}
          color={FLORA_COLORS.cuticleWax}
          opacity={activeLayer === "cuticle" ? 0.92 : 0.62}
          roughness={0.12}
          transparent
        />
      </mesh>
      <Blobs
        blobs={leaf.upper}
        deep={FLORA_COLORS.epidermisDeep}
        faded={activeLayer !== "upperEpidermis"}
        gloss={0.6}
        shape="box"
        sun={FLORA_COLORS.epidermisPale}
      />
      <Blobs
        blobs={leaf.palisade}
        deep={FLORA_COLORS.palisadeDeep}
        faded={activeLayer !== "palisade"}
        shape="pill"
        sun={FLORA_COLORS.palisadePale}
      />
      <Blobs
        blobs={leaf.spongy}
        deep={FLORA_COLORS.spongyDeep}
        faded={activeLayer !== "spongy"}
        shape="ball"
        sun={FLORA_COLORS.spongyPale}
      />
      <Blobs
        blobs={leaf.plastids}
        deep={FLORA_COLORS.plastidDeep}
        gloss={0.7}
        shape="ball"
        sun={FLORA_COLORS.plastidPale}
      />
      <Blobs
        blobs={leaf.sheath}
        deep={FLORA_COLORS.sheathDeep}
        faded={activeLayer !== "vascular"}
        shape="tube"
        sun={FLORA_COLORS.sheathPale}
      />
      <Blobs
        blobs={leaf.xylem}
        deep={FLORA_COLORS.xylemDeep}
        faded={activeLayer !== "vascular"}
        shape="tube"
        sun={FLORA_COLORS.xylemPale}
      />
      <Blobs
        blobs={leaf.bores}
        deep={FLORA_COLORS.boreDark}
        gloss={0}
        shape="tube"
        sun={FLORA_COLORS.boreDark}
      />
      <Blobs
        blobs={leaf.phloem}
        deep={FLORA_COLORS.phloemDeep}
        faded={activeLayer !== "vascular"}
        shape="tube"
        sun={FLORA_COLORS.phloemPale}
      />
      <Blobs
        blobs={leaf.lower}
        deep={FLORA_COLORS.epidermisDeep}
        faded={activeLayer !== "lowerEpidermis"}
        gloss={0.6}
        shape="box"
        sun={FLORA_COLORS.epidermisPale}
      />
      <Blobs
        blobs={leaf.guards}
        deep={FLORA_COLORS.guardDeep}
        faded={activeLayer !== "stoma"}
        gloss={0.6}
        shape="ball"
        sun={FLORA_COLORS.guardPale}
      />

      <mesh position={[-0.93, focusY, 0.34]}>
        <sphereGeometry args={[0.027, 12, 10]} />
        <meshStandardMaterial
          color={FOLIAGE_COLORS.scanRing}
          roughness={0.32}
        />
      </mesh>
    </group>
  );
}
