import { CoordinateFrameSchema } from "@repo/design-system/components/three/frame";
import { Array as Arr, Effect, HashMap, Option, Schema } from "effect";
import type { Object3D } from "three";
import {
  Box2,
  Box3,
  InstancedMesh,
  Line,
  Matrix4,
  Mesh,
  Points,
  Vector2,
  Vector3,
} from "three";

const LabelGapSchema = Schema.Struct({
  x: Schema.Finite,
  y: Schema.Finite,
});

const CameraLabelBoundsSchema = Schema.Struct({
  anchorX: Schema.Finite,
  anchorY: Schema.Finite,
  gap: LabelGapSchema,
  height: Schema.Finite,
  pixels: Schema.optionalKey(
    Schema.Struct({
      width: Schema.Finite,
      height: Schema.Finite,
    })
  ),
  rotation: Schema.Finite,
  width: Schema.Finite,
});

export type CameraLabelBounds = typeof CameraLabelBoundsSchema.Type;

const CameraPixelLabelSchema = Schema.Struct({
  anchors: Schema.instanceOf(Box3),
  gap: LabelGapSchema,
  rectangle: Schema.instanceOf(Box2),
});

/** A fixed pixel rectangle follows an anchor's complete world-space envelope. */
export type CameraPixelLabel = typeof CameraPixelLabelSchema.Type;

const CameraMeasurementSchema = Schema.Struct({
  bounds: Schema.instanceOf(Box3),
  /**
   * The world corners of every measured part's own box. Their hull is the
   * content's true outline, which a sparse or turned scene fills far less than
   * the world box round it.
   */
  corners: Schema.Array(Schema.instanceOf(Vector3)),
  labels: Schema.Array(CameraPixelLabelSchema),
});

type CameraMeasurement = typeof CameraMeasurementSchema.Type;

const CameraMotionBoundsSchema = Schema.Struct({
  rotation: Schema.optional(Schema.Literals(["x", "y", "z", "all"])),
  scale: Schema.optional(Schema.Finite),
  translation: Schema.optional(CoordinateFrameSchema),
});

export type CameraMotionBounds = typeof CameraMotionBoundsSchema.Type;

export type CameraSubjectBounds = Box3 | false | CameraMotionBounds;

/**
 * Samples finite scene geometry at a React or viewport update boundary.
 * Explicit subjects own an entire animation envelope; false excludes decoration.
 * HTML rectangles are camera-facing world extents, so rich math participates in
 * the same fit without duplicating or flattening its rendered content.
 * Subjects and labels are keyed by `Object3D.id`, because Effect hashes object
 * keys structurally instead of by identity.
 */
export const measureCameraBounds = Effect.fn("camera.measureBounds")(
  function* ({
    labels,
    position,
    root,
    subjects,
    target,
  }: {
    labels: HashMap.HashMap<number, CameraLabelBounds>;
    position: Vector3;
    root: Object3D;
    subjects: HashMap.HashMap<number, CameraSubjectBounds>;
    target: Vector3;
  }) {
    const basis = new Matrix4().lookAt(position, target, new Vector3(0, 1, 0));
    const right = new Vector3().setFromMatrixColumn(basis, 0);
    const up = new Vector3().setFromMatrixColumn(basis, 1);
    yield* Effect.sync(() => root.updateWorldMatrix(true, true));

    const visit = Effect.fn("camera.measureSubjectBounds")(function* (
      object: Object3D,
      parent: Matrix4
    ): Effect.fn.Return<CameraMeasurement> {
      const subject = subjects.pipe(
        HashMap.get(object.id),
        Option.getOrUndefined
      );
      if (!object.visible || subject === false) {
        return { bounds: new Box3(), corners: [], labels: [] };
      }

      const matrix = parent.clone().multiply(object.matrix);
      if (subject instanceof Box3) {
        const corners = boxCorners(subject, matrix);
        return {
          bounds: new Box3().setFromPoints(corners),
          corners,
          labels: [],
        };
      }
      if (subject) {
        const motionChildren = yield* Effect.forEach(object.children, (child) =>
          visit(child, new Matrix4())
        );
        const envelopes = Arr.map(motionChildren, (child) =>
          motionEnvelope(child.bounds, subject)
        );
        return transformMeasurement(
          {
            bounds: unionBounds(envelopes),
            corners: Arr.flatMap(envelopes, (envelope) =>
              boxCorners(envelope, new Matrix4())
            ),
            labels: Arr.flatMap(motionChildren, (child) =>
              Arr.map(child.labels, (label) => ({
                ...label,
                anchors: motionEnvelope(label.anchors, subject),
              }))
            ),
          },
          parent
        );
      }

      const ownCorners = yield* measureGeometryCorners(object, matrix);
      const label = labels.pipe(HashMap.get(object.id), Option.getOrUndefined);
      const ownLabelCorners = label
        ? labelCorners(label, matrix, right, up)
        : [];
      const localCorners = Arr.appendAll(ownCorners, ownLabelCorners);

      const children = yield* Effect.forEach(object.children, (child) =>
        visit(child, matrix)
      );
      const bounds = new Box3().setFromPoints([...localCorners]);
      for (const child of children) {
        bounds.union(child.bounds);
      }
      const corners = Arr.appendAll(
        localCorners,
        Arr.flatMap(children, (child) => child.corners)
      );
      const ownLabels = label?.pixels
        ? [pixelLabelBounds(label, label.pixels, matrix)]
        : [];
      return {
        bounds,
        corners,
        labels: [
          ...ownLabels,
          ...Arr.flatMap(children, (child) => child.labels),
        ],
      };
    });

    const measured = yield* visit(
      root,
      root.parent?.matrixWorld ?? new Matrix4()
    );
    return measured.bounds.isEmpty() ? Option.none() : Option.some(measured);
  }
);

function unionBounds(boxes: readonly Box3[]) {
  const bounds = new Box3();
  for (const box of boxes) {
    bounds.union(box);
  }
  return bounds;
}

function transformMeasurement(measured: CameraMeasurement, matrix: Matrix4) {
  measured.bounds.applyMatrix4(matrix);
  for (const corner of measured.corners) {
    corner.applyMatrix4(matrix);
  }
  for (const label of measured.labels) {
    label.anchors.applyMatrix4(matrix);
  }
  return measured;
}

function motionEnvelope(
  bounds: Box3,
  { rotation, scale = 1, translation }: CameraMotionBounds
) {
  const envelope = bounds.clone();
  if (envelope.isEmpty()) {
    return envelope;
  }
  if (rotation === "all") {
    const radius = Math.hypot(
      Math.max(Math.abs(envelope.min.x), Math.abs(envelope.max.x)),
      Math.max(Math.abs(envelope.min.y), Math.abs(envelope.max.y)),
      Math.max(Math.abs(envelope.min.z), Math.abs(envelope.max.z))
    );
    envelope.min.setScalar(-radius);
    envelope.max.setScalar(radius);
  } else if (rotation) {
    const first = rotation === "x" ? "y" : "x";
    const second = rotation === "z" ? "y" : "z";
    const radius = Math.hypot(
      Math.max(Math.abs(envelope.min[first]), Math.abs(envelope.max[first])),
      Math.max(Math.abs(envelope.min[second]), Math.abs(envelope.max[second]))
    );
    envelope.min[first] = -radius;
    envelope.max[first] = radius;
    envelope.min[second] = -radius;
    envelope.max[second] = radius;
  }
  envelope.min.multiplyScalar(scale);
  envelope.max.multiplyScalar(scale);
  if (translation) {
    envelope.min.add(
      new Vector3(translation.x.min, translation.y.min, translation.z.min)
    );
    envelope.max.add(
      new Vector3(translation.x.max, translation.y.max, translation.z.max)
    );
  }
  return envelope;
}

/** The eight corners of a local box carried into the world, none for an empty box. */
function boxCorners(box: Box3, matrix: Matrix4) {
  if (box.isEmpty()) {
    return [];
  }
  return Arr.flatMap([box.min.x, box.max.x], (x) =>
    Arr.flatMap([box.min.y, box.max.y], (y) =>
      Arr.map([box.min.z, box.max.z], (z) =>
        new Vector3(x, y, z).applyMatrix4(matrix)
      )
    )
  );
}

/** Resolves a camera-facing HTML rectangle's corners in the geometry's world space. */
function labelCorners(
  label: CameraLabelBounds,
  matrix: Matrix4,
  right: Vector3,
  up: Vector3
) {
  const origin = new Vector3().setFromMatrixPosition(matrix);
  const cosine = Math.cos(label.rotation);
  const sine = Math.sin(label.rotation);
  return Arr.flatMap([label.anchorX, label.anchorX + 1], (x) =>
    Arr.map([label.anchorY, label.anchorY + 1], (y) => {
      const horizontal = x * label.width + label.gap.x;
      const vertical = y * label.height + label.gap.y;
      return origin
        .clone()
        .addScaledVector(right, horizontal * cosine - vertical * sine)
        .addScaledVector(up, -(horizontal * sine + vertical * cosine));
    })
  );
}

function pixelLabelBounds(
  label: CameraLabelBounds,
  pixels: NonNullable<CameraLabelBounds["pixels"]>,
  matrix: Matrix4
): CameraPixelLabel {
  const position = new Vector3().setFromMatrixPosition(matrix);
  const rectangle = new Box2();
  const cosine = Math.cos(label.rotation);
  const sine = Math.sin(label.rotation);
  for (const x of [label.anchorX, label.anchorX + 1]) {
    for (const y of [label.anchorY, label.anchorY + 1]) {
      const horizontal = x * pixels.width;
      const vertical = y * pixels.height;
      rectangle.expandByPoint(
        new Vector2(
          horizontal * cosine - vertical * sine,
          -(horizontal * sine + vertical * cosine)
        )
      );
    }
  }
  return {
    anchors: new Box3(position.clone(), position.clone()),
    gap: {
      x: label.gap.x * cosine - label.gap.y * sine,
      y: -(label.gap.x * sine + label.gap.y * cosine),
    },
    rectangle,
  };
}

/** Samples the renderer-owned buffers, including the current instance matrices. */
const measureGeometryCorners = Effect.fn("camera.measureGeometryCorners")(
  (object: Object3D, matrix: Matrix4) =>
    Effect.sync(() => {
      if (object instanceof InstancedMesh) {
        object.boundingBox ??= new Box3();
        object.computeBoundingBox();
        return boxCorners(object.boundingBox, matrix);
      }
      if (
        !(
          object instanceof Mesh ||
          object instanceof Line ||
          object instanceof Points
        )
      ) {
        return [];
      }
      object.geometry.boundingBox ??= new Box3();
      object.geometry.computeBoundingBox();
      return boxCorners(object.geometry.boundingBox, matrix);
    })
);
