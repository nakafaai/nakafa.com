import {
  MathAppearanceSchema,
  SpacePointSchema,
} from "@nakafa/aksara-contracts/math/base";
import { createCuboid } from "@repo/design-system/lib/geometry/cuboid";
import { Array as Arr, MutableList, Schema } from "effect";
import {
  clipPlaneLine,
  clipPlanePath,
  clipSpaceLine,
  clipSpacePath,
  containsPlanePoint,
  containsSpacePoint,
} from "@/lib/content/renderer/client/base/visual/clip";
import { resolvePlaneCurve } from "@/lib/content/renderer/client/base/visual/curve";
import {
  isPlaneFormula,
  isSpaceFormula,
} from "@/lib/content/renderer/client/base/visual/formula";
import { resolveVisualReach } from "@/lib/content/renderer/client/base/visual/reach";
import type {
  PlaneObject,
  PlanePoint,
  PlaneVisual,
  SpaceObject,
  SpacePoint,
  SpaceVisual,
} from "@/lib/content/renderer/client/base/visual/scene";
import type { VisualProjection } from "@/lib/content/renderer/client/base/visual/transform";
import {
  projectVisualPoint,
  resolveVisualProjection,
} from "@/lib/content/renderer/client/base/visual/transform";

const MathPathArrowsSchema = Schema.Literals(["end", "none"]);
type MathPathArrows = typeof MathPathArrowsSchema.Type;
const VisualMarkerSchema = Schema.Struct({
  appearance: MathAppearanceSchema,
  at: SpacePointSchema,
  id: Schema.String,
});
type VisualMarker = typeof VisualMarkerSchema.Type;
/**
 * One drawn path. An unbounded one, a line or a ray, runs to the reach, past
 * every view, so the camera's fit and the still's view leave it out. A dashed
 * one shows points that do not belong to it, such as a strict boundary.
 */
const VisualPathSchema = Schema.Struct({
  appearance: MathAppearanceSchema,
  arrows: MathPathArrowsSchema,
  dashed: Schema.Boolean,
  id: Schema.String,
  points: Schema.Array(SpacePointSchema),
  unbounded: Schema.Boolean,
});
type VisualPath = typeof VisualPathSchema.Type;
const VisualRegionSchema = Schema.Struct({
  appearance: MathAppearanceSchema,
  id: Schema.String,
  vertices: Schema.Array(SpacePointSchema),
});
type VisualRegion = typeof VisualRegionSchema.Type;
const VisualGeometrySchema = Schema.Struct({
  markers: VisualMarkerSchema.pipe(Schema.Array, Schema.mutable),
  paths: VisualPathSchema.pipe(Schema.Array, Schema.mutable),
  regions: VisualRegionSchema.pipe(Schema.Array, Schema.mutable),
});
type VisualGeometry = typeof VisualGeometrySchema.Type;
/**
 * Only a vector ends in a head. A line or a ray runs on past every view in an
 * unbounded world, so it has no end to mark.
 */
function arrows(
  kind: PlaneObject["kind"] | SpaceObject["kind"]
): MathPathArrows {
  return kind === "vector" ? "end" : "none";
}
/** Collects the markers, paths, and regions of one scene in the order its objects add them. */
function createGeometryBuilder() {
  return {
    markers: MutableList.make<VisualMarker>(),
    paths: MutableList.make<VisualPath>(),
    regions: MutableList.make<VisualRegion>(),
  };
}
type GeometryBuilder = ReturnType<typeof createGeometryBuilder>;
function appendPath(geometry: GeometryBuilder, path: VisualPath) {
  const first = path.points[0];
  if (
    first &&
    Arr.every(
      path.points,
      ({ x, y, z }) => x === first.x && y === first.y && z === first.z
    )
  ) {
    MutableList.append(geometry.markers, {
      appearance: path.appearance,
      at: first,
      id: path.id,
    });
    return;
  }
  MutableList.append(geometry.paths, path);
}
function appendPaths(
  geometry: GeometryBuilder,
  object: PlaneObject | SpaceObject,
  paths: readonly (readonly (PlanePoint | SpacePoint)[])[],
  projection: VisualProjection
) {
  Arr.forEach(paths, (points, index) => {
    appendPath(geometry, {
      appearance: object.appearance,
      arrows: arrows(object.kind),
      dashed: "stroke" in object && object.stroke === "dashed",
      id: paths.length === 1 ? object.id : `${object.id}:part:${index + 1}`,
      points: Arr.map(points, (point) => projectVisualPoint(point, projection)),
      unbounded: object.kind === "line" || object.kind === "ray",
    });
  });
}
function appendPlane(
  geometry: GeometryBuilder,
  scene: PlaneVisual,
  projection: VisualProjection,
  object: PlaneObject
) {
  if (isPlaneFormula(object)) {
    return;
  }
  if (object.kind === "point") {
    if (containsPlanePoint(scene.frame, object.at)) {
      MutableList.append(geometry.markers, {
        appearance: object.appearance,
        at: projectVisualPoint(object.at, projection),
        id: object.id,
      });
    }
    return;
  }
  if (
    object.kind === "arc" ||
    object.kind === "circle" ||
    object.kind === "quadratic"
  ) {
    appendPath(geometry, {
      appearance: object.appearance,
      arrows: "none",
      dashed: false,
      id: object.id,
      points: resolvePlaneCurve(object, projection),
      unbounded: false,
    });
    return;
  }
  if (object.kind === "polygon") {
    MutableList.append(geometry.regions, {
      appearance: object.appearance,
      id: object.id,
      vertices: Arr.map(object.vertices, (point) =>
        projectVisualPoint(point, projection)
      ),
    });
    appendPaths(
      geometry,
      object,
      [[...object.vertices, object.vertices[0]]],
      projection
    );
    return;
  }
  if (object.kind === "line" || object.kind === "ray") {
    const { box } = resolveVisualReach(scene, projection);
    const reach = { ...scene.frame, x: box.x, y: box.y };
    const path =
      object.kind === "line"
        ? clipPlaneLine(reach, ...object.through, false)
        : clipPlaneLine(reach, object.from, object.through, true);
    appendPaths(geometry, object, path ? [path] : [], projection);
    return;
  }
  appendPaths(
    geometry,
    object,
    clipPlanePath(
      scene.frame,
      object.kind === "segment" || object.kind === "vector"
        ? [object.from, object.to]
        : object.vertices
    ),
    projection
  );
}
function appendSpace(
  geometry: GeometryBuilder,
  scene: SpaceVisual,
  projection: VisualProjection,
  object: SpaceObject
) {
  if (isSpaceFormula(object)) {
    return;
  }
  if (object.kind === "point") {
    if (containsSpacePoint(scene.frame, object.at)) {
      MutableList.append(geometry.markers, {
        appearance: object.appearance,
        at: projectVisualPoint(object.at, projection),
        id: object.id,
      });
    }
    return;
  }
  if (object.kind === "cuboid") {
    const cuboid = createCuboid({ center: object.center, ...object.size });
    Arr.forEach(cuboid.edges, (edge, index) => {
      appendPaths(
        geometry,
        { ...object, id: `${object.id}:edge:${index + 1}` },
        clipSpacePath(scene.frame, edge),
        projection
      );
    });
    return;
  }
  if (object.kind === "line" || object.kind === "ray") {
    const { box } = resolveVisualReach(scene, projection);
    const reach = { ...scene.frame, ...box };
    const path =
      object.kind === "line"
        ? clipSpaceLine(reach, ...object.through, false)
        : clipSpaceLine(reach, object.from, object.through, true);
    appendPaths(geometry, object, path ? [path] : [], projection);
    return;
  }
  appendPaths(
    geometry,
    object,
    clipSpacePath(
      scene.frame,
      object.kind === "segment" || object.kind === "vector"
        ? [object.from, object.to]
        : object.vertices,
      object.kind === "polygon"
    ),
    projection
  );
}
/**
 * Resolves both scene dimensions into shared three-dimensional primitives.
 * Formula objects sample themselves in `formula.ts`, at the sliders' values.
 */
export function resolveVisualGeometry(
  scene: PlaneVisual | SpaceVisual,
  projection = resolveVisualProjection(scene)
): VisualGeometry {
  const geometry = createGeometryBuilder();
  if (scene.space === "plane") {
    for (const object of scene.objects) {
      appendPlane(geometry, scene, projection, object);
    }
  } else {
    for (const object of scene.objects) {
      appendSpace(geometry, scene, projection, object);
    }
  }
  return {
    markers: MutableList.takeAll(geometry.markers),
    paths: MutableList.takeAll(geometry.paths),
    regions: MutableList.takeAll(geometry.regions),
  };
}
