import type {
  SuccessionPathway,
  SuccessionStage,
} from "@repo/design-system/components/contents/biology/succession/model";
import { evaluateSuccessionStage } from "@repo/design-system/components/contents/biology/succession/model";
import { CameraControls } from "@repo/design-system/components/three/camera/controls";
import { CameraBounds } from "@repo/design-system/components/three/camera/framing";
import {
  FernRosette,
  LeafLitter,
  LichenCrust,
  MossCarpet,
  RockOutcrop,
} from "@repo/design-system/components/three/flora/groundcover";
import {
  CharredBranch,
  SoilProfile,
} from "@repo/design-system/components/three/flora/strata";
import { Tree } from "@repo/design-system/components/three/flora/tree";
import { ThreeLabel } from "@repo/design-system/components/three/label";
import { BIOME_COLORS } from "@repo/design-system/lib/material/biome";

export function EcologicalSuccessionScene({
  parts,
  pathway,
  stage,
}: {
  readonly parts: Readonly<
    Record<
      "bedrock" | "canopyTree" | "pioneerPlant" | "shrubLayer" | "topsoil",
      string
    >
  >;
  readonly pathway: SuccessionPathway;
  readonly stage: SuccessionStage;
}) {
  const metrics = evaluateSuccessionStage(pathway, stage);
  const depth = metrics.soilDepthCm * 0.0082;
  const surface = 0.26 + depth;
  const secondary = pathway === "secondary";
  const hasPioneer = stage !== "bareRock" || secondary;
  const shrub = stage === "grassShrub";
  const mature = stage === "climaxForest";
  const canopy = stage === "youngWoodland" || mature;
  const undergrowth = shrub || canopy;
  const shrubScale = canopy ? 0.58 : 0.85;
  const coniferScale = mature ? 0.88 : 0.71;
  const shrubHeight = surface + (canopy ? 0.43 : 0.64);
  const canopyHeight = surface + (mature ? 1.25 : 0.99);

  return (
    <group>
      <CameraControls
        cameraPosition={[1.15, 2.15, 4.1]}
        cameraTarget={[0, 0.6, 0]}
        fov={34}
        framing="content"
      />
      <CameraBounds
        bounds={{
          x: { min: -1.22, max: 1.22 },
          y: { min: 0, max: surface },
          z: { min: -0.77, max: 0.77 },
        }}
      >
        <SoilProfile depth={depth} />
      </CameraBounds>
      <CameraBounds>
        <group position={[0, surface - 0.006, 0]}>
          <group
            position={[-0.86, 0, -0.27]}
            rotation={[0, 0.4, 0]}
            scale={0.3}
          >
            <RockOutcrop seed={36} />
          </group>
          <group
            position={[-0.94, 0, 0.17]}
            rotation={[0, 0.9, 0]}
            scale={0.22}
          >
            <RockOutcrop seed={38} squat={0.35} />
          </group>
          {secondary ? (
            <group position={[-0.12, 0, -0.42]}>
              <CharredBranch />
            </group>
          ) : null}
          {hasPioneer ? (
            <group>
              <group position={[-0.69, 0, 0.31]}>
                <MossCarpet seed={12} />
              </group>
              <group position={[-0.64, 0.009, -0.07]}>
                <LichenCrust seed={11} />
              </group>
            </group>
          ) : null}
          {undergrowth ? (
            <group>
              <group position={[-0.38, 0, 0.39]}>
                <FernRosette seed={14} />
              </group>
              <group position={[-0.13, 0, 0.14]} scale={shrubScale}>
                <Tree habit="shrub" seed={15} />
              </group>
              <group position={[0.5, 0, 0.11]}>
                <LeafLitter seed={22} />
              </group>
            </group>
          ) : null}
          {canopy ? (
            <group>
              <group position={[0.41, 0, -0.2]} scale={coniferScale}>
                <Tree habit="conifer" seed={16} />
              </group>
              {mature ? (
                <group position={[0.78, 0, 0.23]} scale={0.68}>
                  <Tree habit="broadleaf" seed={17} />
                </group>
              ) : null}
            </group>
          ) : null}
        </group>
      </CameraBounds>

      <ThreeLabel
        anchorX="right"
        anchorY="top"
        color={BIOME_COLORS.labelInk}
        fontSize="compact"
        position={[-0.02, 0.04, 0.81]}
      >
        {parts.bedrock}
      </ThreeLabel>
      {depth > 0 ? (
        <ThreeLabel
          anchorX="left"
          anchorY="top"
          color={BIOME_COLORS.labelInk}
          fontSize="compact"
          position={[0.05, surface - 0.045, 0.82]}
        >
          {parts.topsoil}
        </ThreeLabel>
      ) : null}
      {hasPioneer ? (
        <ThreeLabel
          anchorX="right"
          color={BIOME_COLORS.labelInk}
          fontSize="compact"
          position={[-0.57, surface + 0.16, 0.39]}
        >
          {parts.pioneerPlant}
        </ThreeLabel>
      ) : null}
      {undergrowth ? (
        <ThreeLabel
          anchorX="left"
          color={BIOME_COLORS.labelInk}
          fontSize="compact"
          position={[-0.11, shrubHeight, 0.33]}
        >
          {parts.shrubLayer}
        </ThreeLabel>
      ) : null}
      {canopy ? (
        <ThreeLabel
          anchorX="left"
          color={BIOME_COLORS.labelInk}
          fontSize="compact"
          position={[0.61, canopyHeight, -0.12]}
        >
          {parts.canopyTree}
        </ThreeLabel>
      ) : null}
    </group>
  );
}
