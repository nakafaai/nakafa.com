import { OrthographicCamera } from "@react-three/drei";
import { useThree } from "@react-three/fiber";
import { REAGENT_COLORS } from "@repo/design-system/lib/material/reagent";
import type { ReactNode } from "react";
import { useEffect, useMemo } from "react";
import {
  BufferGeometry,
  CanvasTexture,
  DataTexture,
  DoubleSide,
  Float32BufferAttribute,
  LinearMipmapLinearFilter,
  SRGBColorSpace,
} from "three";

/** Texture resolution for mipmapped bright-field slide specimens. */
const SPECIMEN_TEXTURE = 2048;

/** Radial bright-field vignette texture falling off gently toward the field stop. */
function createVignette() {
  const size = 512;
  const data = new Uint8Array(size * size * 4);
  for (let row = 0; row < size; row += 1) {
    for (let column = 0; column < size; column += 1) {
      const x = (column + 0.5) / size - 0.5;
      const y = (row + 0.5) / size - 0.5;
      const distance = Math.hypot(x, y) * 2;
      const rim = Math.min(1, Math.max(0, (1 - distance) / 0.03));
      const light = rim * (1 - 0.38 * Math.min(1, distance) ** 3);
      const value = Math.round(255 * light);
      data.set([value, value, value, 255], (row * size + column) * 4);
    }
  }
  const texture = new DataTexture(data, size, size);
  texture.needsUpdate = true;
  return texture;
}

/** Traces one closed 2D polygon in field units onto a canvas scaled around the field middle. */
function tracePolygon(
  context: CanvasRenderingContext2D,
  outline: readonly (readonly [number, number])[],
  radius: number,
  scale: number
) {
  context.beginPath();
  for (const [x, z] of outline) {
    context.lineTo((x + radius) * scale, (z + radius) * scale);
  }
  context.closePath();
}

/**
 * The view down a bright-field microscope eyepiece: an orthographic camera
 * framing the circular illuminated field and the black tube surround around it,
 * plus an opaque top aperture stop clipping anything outside `radius`.
 */
export function BrightField({
  children,
  radius = 60,
}: {
  readonly children: ReactNode;
  readonly radius?: number;
}) {
  const vignette = useMemo(createVignette, []);
  const size = useThree((state) => state.size);
  useEffect(() => () => vignette.dispose(), [vignette]);
  const zoom = Math.min(size.width, size.height) / (2 * radius * 1.08);

  return (
    <>
      <OrthographicCamera
        far={400}
        makeDefault
        near={0.1}
        position={[0, 200, 0]}
        rotation={[-Math.PI / 2, 0, 0]}
        zoom={zoom}
      />
      <mesh position={[0, -0.6, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[radius * 6, radius * 6]} />
        <meshBasicMaterial
          color={REAGENT_COLORS.microscopeDark}
          toneMapped={false}
        />
      </mesh>
      <mesh position={[0, -0.5, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[radius * 1.01, 256]} />
        <meshBasicMaterial
          color={REAGENT_COLORS.microscopeLight}
          map={vignette}
          toneMapped={false}
        />
      </mesh>
      {children}
      <mesh position={[0, 1, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[radius, radius * 6, 192]} />
        <meshBasicMaterial
          color={REAGENT_COLORS.microscopeDark}
          toneMapped={false}
        />
      </mesh>
    </>
  );
}

/**
 * Paints stained slide cells (cell walls, bodies, and nuclei polygons) onto a
 * mipmapped canvas texture across the bright field so fine low-power tissues
 * blend cleanly without pixel moire.
 */
export function SpecimenCanvas({
  bodyColor,
  cellOutlines,
  edgeColor,
  lineWidth,
  nucleiOutlines,
  nucleusColor,
  radius = 60,
}: {
  readonly bodyColor: string;
  readonly cellOutlines: readonly (readonly (readonly [number, number])[])[];
  readonly edgeColor: string;
  readonly lineWidth: number;
  readonly nucleiOutlines: readonly (readonly (readonly [number, number])[])[];
  readonly nucleusColor: string;
  readonly radius?: number;
}) {
  const texture = useMemo(() => {
    const canvas = document.createElement("canvas");
    canvas.width = SPECIMEN_TEXTURE;
    canvas.height = SPECIMEN_TEXTURE;
    const built = new CanvasTexture(canvas);
    const context = canvas.getContext("2d");
    if (context === null) {
      return built;
    }
    const scale = SPECIMEN_TEXTURE / (2 * radius);
    context.lineJoin = "round";
    context.lineWidth = Math.max(1.5, lineWidth * scale);
    for (const outline of cellOutlines) {
      tracePolygon(context, outline, radius, scale);
      context.globalAlpha = 0.5;
      context.fillStyle = bodyColor;
      context.fill();
      context.globalAlpha = 1;
      context.strokeStyle = edgeColor;
      context.stroke();
    }
    context.fillStyle = nucleusColor;
    for (const shape of nucleiOutlines) {
      tracePolygon(context, shape, radius, scale);
      context.fill();
    }
    built.colorSpace = SRGBColorSpace;
    built.anisotropy = 8;
    built.minFilter = LinearMipmapLinearFilter;
    built.needsUpdate = true;
    return built;
  }, [
    bodyColor,
    cellOutlines,
    edgeColor,
    lineWidth,
    nucleiOutlines,
    nucleusColor,
    radius,
  ]);

  useEffect(() => () => texture.dispose(), [texture]);

  return (
    <mesh rotation={[-Math.PI / 2, 0, 0]}>
      <planeGeometry args={[radius * 2, radius * 2]} />
      <meshBasicMaterial
        map={texture}
        side={DoubleSide}
        toneMapped={false}
        transparent
      />
    </mesh>
  );
}

/**
 * An engraved straight optical scale (eyepiece graticule or stage micrometer):
 * one crisp baseline plus tick marks rendered as line segments in field units.
 */
export function EngravedScale({
  barLength,
  barPosition,
  barThickness,
  color,
  ticks,
}: {
  readonly barLength: number;
  readonly barPosition: readonly [number, number, number];
  readonly barThickness: number;
  readonly color: string;
  readonly ticks: readonly number[];
}) {
  const geometry = useMemo(() => {
    const built = new BufferGeometry();
    built.setAttribute("position", new Float32BufferAttribute(ticks, 3));
    return built;
  }, [ticks]);

  useEffect(() => () => geometry.dispose(), [geometry]);

  return (
    <group>
      <mesh position={barPosition} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[barLength, barThickness]} />
        <meshBasicMaterial color={color} toneMapped={false} />
      </mesh>
      <lineSegments geometry={geometry}>
        <lineBasicMaterial color={color} toneMapped={false} />
      </lineSegments>
    </group>
  );
}
