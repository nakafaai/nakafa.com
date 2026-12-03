import { useReducedMotion } from "@mantine/hooks";
import { useFrame, useThree } from "@react-three/fiber";
import { simulationStep } from "@repo/design-system/components/contents/simulation/ticker";
import { eased } from "@repo/design-system/components/three/instrument/scale";
import {
  RETICLE_ANCHOR,
  RETICLE_DUST,
  RETICLE_RADIUS,
  RETICLE_SPAN,
  reticleTicks,
  specimenPlacement,
} from "@repo/design-system/components/three/optic/graticule";
import { getColor } from "@repo/design-system/lib/color";
import { BIOLOGY_COLORS } from "@repo/design-system/lib/material/biology";
import { INSTRUMENT_COLORS } from "@repo/design-system/lib/material/instrument";
import { REAGENT_COLORS } from "@repo/design-system/lib/material/reagent";
import { PLOT_COLORS } from "@repo/design-system/lib/plot";
import { useEffect, useLayoutEffect, useMemo, useRef } from "react";
import type { Mesh } from "three";
import {
  CanvasTexture,
  DoubleSide,
  LinearMipmapLinearFilter,
  SRGBColorSpace,
} from "three";

/** Texture size for the Kohler bright-field disc and engraved eyepiece scale. */
const FIELD_PIXELS = 1024;

/** Texture size for the cylindrical keratin hair shaft with cuticle and medulla. */
const HAIR_WIDTH_PIXELS = 256;
const HAIR_HEIGHT_PIXELS = 1024;

/** Vertical position of the fuchsia measurement bracket below the reticle axis. */
const BRACKET_Y = -0.11;

/** Half-height of the vertical end-ticks on the measurement bracket. */
const BRACKET_CAP = 0.045;

/** Stroke thickness of the fuchsia measurement bracket bars, in reticle units. */
const BRACKET_STROKE = 0.015;

/** Exponential zoom easing rate when switching objectives, per second. */
const ZOOM_RATE = 6;

/** Paints the radial Kohler bright-field disc with soft out-of-focus dust motes. */
function createBrightFieldTexture() {
  const canvas = document.createElement("canvas");
  canvas.width = FIELD_PIXELS;
  canvas.height = FIELD_PIXELS;
  const texture = new CanvasTexture(canvas);
  const context = canvas.getContext("2d");
  if (context === null) {
    return texture;
  }
  const half = FIELD_PIXELS / 2;
  const gradient = context.createRadialGradient(
    half,
    half,
    0,
    half,
    half,
    half
  );
  gradient.addColorStop(0, REAGENT_COLORS.microscopeLight);
  gradient.addColorStop(0.72, INSTRUMENT_COLORS.lampLight);
  gradient.addColorStop(0.94, BIOLOGY_COLORS.onionCell);
  gradient.addColorStop(1, getColor("STONE", 600));
  context.fillStyle = gradient;
  context.fillRect(0, 0, FIELD_PIXELS, FIELD_PIXELS);

  context.save();
  context.filter = "blur(8px)";
  context.fillStyle = INSTRUMENT_COLORS.hair;
  context.globalAlpha = 0.16;
  for (const [x, y, size] of RETICLE_DUST) {
    context.beginPath();
    context.arc(half + x * half, half - y * half, size * half, 0, Math.PI * 2);
    context.fill();
  }
  context.restore();

  texture.colorSpace = SRGBColorSpace;
  texture.minFilter = LinearMipmapLinearFilter;
  texture.needsUpdate = true;
  return texture;
}

/**
 * Paints a vertical human hair strand: cylindrical translucent brown keratin
 * cortex, darker refracting Becke-line edges, overlapping imbricate cuticle
 * scale ridges, and a fragmented dark medullary core.
 */
function createHairTexture() {
  const canvas = document.createElement("canvas");
  canvas.width = HAIR_WIDTH_PIXELS;
  canvas.height = HAIR_HEIGHT_PIXELS;
  const texture = new CanvasTexture(canvas);
  const context = canvas.getContext("2d");
  if (context === null) {
    return texture;
  }
  const width = HAIR_WIDTH_PIXELS;
  const height = HAIR_HEIGHT_PIXELS;

  const cortex = context.createLinearGradient(0, 0, width, 0);
  cortex.addColorStop(0, BIOLOGY_COLORS.ink);
  cortex.addColorStop(0.16, INSTRUMENT_COLORS.hair);
  cortex.addColorStop(0.46, INSTRUMENT_COLORS.oak);
  cortex.addColorStop(0.56, INSTRUMENT_COLORS.oak);
  cortex.addColorStop(0.84, INSTRUMENT_COLORS.hair);
  cortex.addColorStop(1, BIOLOGY_COLORS.ink);
  context.globalAlpha = 0.9;
  context.fillStyle = cortex;
  context.fillRect(0, 0, width, height);

  context.globalAlpha = 0.24;
  context.fillStyle = REAGENT_COLORS.microscopeLight;
  context.fillRect(width * 0.36, 0, width * 0.22, height);

  context.strokeStyle = BIOLOGY_COLORS.ink;
  context.globalAlpha = 0.28;
  context.lineWidth = 1.8;
  const scaleStep = 22;
  for (let y = -scaleStep; y < height + scaleStep; y += scaleStep) {
    const wave = Math.sin(y * 0.045) * 4;
    context.beginPath();
    context.moveTo(0, y + 6 + wave);
    context.quadraticCurveTo(width * 0.42, y - 2, width, y + 5 - wave * 0.6);
    context.stroke();
  }

  context.fillStyle = getColor("ZINC", 950);
  context.globalAlpha = 0.34;
  const medullaStep = 68;
  for (let y = 18; y < height; y += medullaStep) {
    const jitter = Math.sin(y * 0.09) * 5;
    const lobeHeight = 16 + ((y * 13) % 14);
    context.beginPath();
    context.ellipse(
      width * 0.5 + jitter * 0.4,
      y + lobeHeight * 0.5,
      width * 0.055,
      lobeHeight * 0.5,
      0,
      0,
      Math.PI * 2
    );
    context.fill();
  }

  texture.colorSpace = SRGBColorSpace;
  texture.minFilter = LinearMipmapLinearFilter;
  texture.needsUpdate = true;
  return texture;
}

/** Paints the crisp black engraved 0..`divisions` eyepiece reticle scale and numerals. */
function createScaleTexture(divisions: number) {
  const canvas = document.createElement("canvas");
  canvas.width = FIELD_PIXELS;
  canvas.height = FIELD_PIXELS;
  const texture = new CanvasTexture(canvas);
  const context = canvas.getContext("2d");
  if (context === null) {
    return texture;
  }
  const half = FIELD_PIXELS / 2;
  const toX = (x: number) => half + (x / RETICLE_RADIUS) * half;
  const toY = (y: number) => half - (y / RETICLE_RADIUS) * half;
  const ticks = reticleTicks(divisions);

  context.strokeStyle = BIOLOGY_COLORS.graticule;
  context.fillStyle = BIOLOGY_COLORS.graticule;
  context.lineCap = "butt";

  context.lineWidth = 3.2;
  context.beginPath();
  context.moveTo(toX(-RETICLE_RADIUS * RETICLE_SPAN), toY(0));
  context.lineTo(toX(RETICLE_RADIUS * RETICLE_SPAN), toY(0));
  context.stroke();

  context.font = "700 32px Inter, system-ui, sans-serif";
  context.textAlign = "center";
  context.textBaseline = "bottom";

  for (const tick of ticks) {
    const px = toX(tick.x);
    context.lineWidth = tick.major ? 3.2 : 2;
    context.beginPath();
    context.moveTo(px, toY(0));
    context.lineTo(px, toY(tick.tall));
    context.stroke();
    if (tick.index % 20 === 0) {
      context.save();
      context.strokeStyle = REAGENT_COLORS.microscopeLight;
      context.lineWidth = 6;
      context.lineJoin = "round";
      context.strokeText(`${tick.index}`, px, toY(tick.tall + 0.035));
      context.restore();
      context.fillText(`${tick.index}`, px, toY(tick.tall + 0.035));
    }
  }

  texture.colorSpace = SRGBColorSpace;
  texture.anisotropy = 8;
  texture.minFilter = LinearMipmapLinearFilter;
  texture.needsUpdate = true;
  return texture;
}

/**
 * Circular bright-field microscope eyepiece view with a calibrated engraved
 * reticle scale, a cylindrical hair specimen that zooms smoothly with the
 * active objective's micrometres-per-division calibration, a fuchsia width
 * bracket, and an opaque circular field-stop aperture. Designed to render
 * cleanly inside `<Inset from="front">` at `look={[0, 0, 0]}`.
 *
 * @param anchorDivision - Reticle division where the specimen's left edge aligns
 * @param diameter - Physical specimen diameter, in micrometres
 * @param division - Micrometres covered by one reticle division at the active objective
 * @param divisions - Total divisions across the eyepiece reticle scale
 */
export function OcularReticle({
  anchorDivision = RETICLE_ANCHOR,
  diameter,
  division,
  divisions,
}: {
  readonly anchorDivision?: number;
  readonly diameter: number;
  readonly division: number;
  readonly divisions: number;
}) {
  const calm = useReducedMotion(undefined, { getInitialValueInEffect: false });
  const invalidate = useThree((state) => state.invalidate);
  const hairRef = useRef<Mesh>(null);
  const barRef = useRef<Mesh>(null);
  const leftCapRef = useRef<Mesh>(null);
  const rightCapRef = useRef<Mesh>(null);
  const logDivision = useRef<number | null>(null);

  const fieldTexture = useMemo(createBrightFieldTexture, []);
  const hairTexture = useMemo(createHairTexture, []);
  const scaleTexture = useMemo(
    () => createScaleTexture(divisions),
    [divisions]
  );

  useEffect(
    () => () => {
      fieldTexture.dispose();
      hairTexture.dispose();
      scaleTexture.dispose();
    },
    [fieldTexture, hairTexture, scaleTexture]
  );

  const applyPlacement = (activeDivision: number) => {
    const placed = specimenPlacement({
      anchorDivision,
      diameter,
      division: activeDivision,
      divisions,
    });
    if (hairRef.current !== null) {
      hairRef.current.position.x = placed.centerX;
      hairRef.current.scale.x = placed.width;
    }
    if (barRef.current !== null) {
      barRef.current.position.x = placed.centerX;
      barRef.current.scale.x = placed.width;
    }
    if (leftCapRef.current !== null) {
      leftCapRef.current.position.x = placed.leftX;
    }
    if (rightCapRef.current !== null) {
      rightCapRef.current.position.x = placed.rightX;
    }
  };

  useLayoutEffect(() => {
    if (logDivision.current === null || calm) {
      logDivision.current = Math.log(division);
    }
    const placed = specimenPlacement({
      anchorDivision,
      diameter,
      division: Math.exp(logDivision.current),
      divisions,
    });
    if (hairRef.current !== null) {
      hairRef.current.position.x = placed.centerX;
      hairRef.current.scale.x = placed.width;
    }
    if (barRef.current !== null) {
      barRef.current.position.x = placed.centerX;
      barRef.current.scale.x = placed.width;
    }
    if (leftCapRef.current !== null) {
      leftCapRef.current.position.x = placed.leftX;
    }
    if (rightCapRef.current !== null) {
      rightCapRef.current.position.x = placed.rightX;
    }
    invalidate();
  }, [anchorDivision, calm, diameter, division, divisions, invalidate]);

  useFrame((_, delta) => {
    const targetLog = Math.log(division);
    const currentLog = logDivision.current ?? targetLog;
    const nextLog = calm
      ? targetLog
      : eased(currentLog, targetLog, ZOOM_RATE, simulationStep(delta));
    logDivision.current = nextLog;
    applyPlacement(Math.exp(nextLog));
    if (nextLog !== targetLog) {
      invalidate();
    }
  });

  return (
    <group>
      <mesh position={[0, 0, 0]}>
        <circleGeometry args={[RETICLE_RADIUS, 128]} />
        <meshBasicMaterial map={fieldTexture} toneMapped={false} />
      </mesh>
      <mesh position={[0, 0, 0.01]} ref={hairRef}>
        <planeGeometry args={[1, RETICLE_RADIUS * 2.08]} />
        <meshBasicMaterial
          map={hairTexture}
          side={DoubleSide}
          toneMapped={false}
          transparent
        />
      </mesh>
      <mesh position={[0, 0, 0.025]}>
        <planeGeometry args={[RETICLE_RADIUS * 2, RETICLE_RADIUS * 2]} />
        <meshBasicMaterial
          depthWrite={false}
          map={scaleTexture}
          toneMapped={false}
          transparent
        />
      </mesh>
      <mesh position={[0, BRACKET_Y, 0.032]} ref={barRef}>
        <planeGeometry args={[1, BRACKET_STROKE]} />
        <meshBasicMaterial color={PLOT_COLORS.fuchsia} toneMapped={false} />
      </mesh>
      <mesh position={[0, BRACKET_Y, 0.032]} ref={leftCapRef}>
        <planeGeometry args={[BRACKET_STROKE, BRACKET_CAP * 2]} />
        <meshBasicMaterial color={PLOT_COLORS.fuchsia} toneMapped={false} />
      </mesh>
      <mesh position={[0, BRACKET_Y, 0.032]} ref={rightCapRef}>
        <planeGeometry args={[BRACKET_STROKE, BRACKET_CAP * 2]} />
        <meshBasicMaterial color={PLOT_COLORS.fuchsia} toneMapped={false} />
      </mesh>
      <mesh position={[0, 0, 0.045]}>
        <ringGeometry
          args={[RETICLE_RADIUS * 0.995, RETICLE_RADIUS * 2.5, 128]}
        />
        <meshBasicMaterial
          color={REAGENT_COLORS.microscopeDark}
          toneMapped={false}
        />
      </mesh>
    </group>
  );
}
