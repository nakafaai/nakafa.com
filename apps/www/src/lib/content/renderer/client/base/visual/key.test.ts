import { describe, expect, it } from "@effect/vitest";
import { Array as Arr } from "effect";
import { sceneKey } from "@/lib/content/renderer/client/base/visual/key";
import type { Notation } from "@/lib/content/renderer/client/base/visual/notation";
import type {
  PlaneVisual,
  SpaceVisual,
} from "@/lib/content/renderer/client/base/visual/scene";

/** Writes runs as one string, a power as `^{...}`, so a test reads the shape. */
function flat(runs: readonly Notation[]): string {
  return Arr.join(
    Arr.map(runs, (run) => {
      if (run.kind === "sup") {
        return `^{${flat(run.runs)}}`;
      }
      return run.kind === "sub" ? `_{${flat(run.runs)}}` : run.text;
    }),
    ""
  );
}

const write = (value: number) => String(Math.round(value * 100) / 100);
const frame = {
  kind: "cartesian",
  x: { max: 4, min: -4 },
  y: { max: 4, min: -0.5 },
} as const;

/** A plane scene of the given objects and label anchors. */
function plane(
  objects: PlaneVisual["objects"],
  labels: PlaneVisual["labels"] = []
): PlaneVisual {
  return { frame, labels, objects, space: "plane", view: { kind: "fit" } };
}

/** Reads a scene's key as `name: value` rows. */
function rows(
  scene: PlaneVisual | SpaceVisual,
  scope: Readonly<Record<string, number>> = {}
) {
  return Arr.map(
    sceneKey(scene, scope, write),
    (fact) => `${fact.key}: ${flat(fact.value)}`
  );
}

const anchor = (key: string, objectId: string) => ({
  at: { x: 0, y: 0 },
  key,
  objectId,
});

describe("sceneKey", () => {
  it("names each labelled object once, in anchor order, with what it reads as on the axes", () => {
    const scene = plane(
      [
        { appearance: "primary", at: { x: 2, y: -3 }, id: "p", kind: "point" },
        {
          appearance: "secondary",
          from: { x: 1, y: 1 },
          id: "v",
          kind: "vector",
          to: { x: 4, y: 5 },
        },
        {
          appearance: "answer",
          id: "l",
          kind: "line",
          through: [
            { x: 0, y: 1 },
            { x: 1, y: 3 },
          ],
        },
        {
          appearance: "highlight",
          center: { x: 1, y: -2 },
          id: "c",
          kind: "circle",
          radius: 3,
        },
        {
          appearance: "reference",
          coefficients: { a: 1, b: -3, c: 2 },
          domain: { max: 4, min: -4 },
          id: "q",
          inputAxis: "x",
          kind: "quadratic",
        },
        {
          appearance: "primary",
          formula: "3 * (1 - x)",
          id: "f",
          kind: "function",
        },
      ],
      [
        anchor("P", "p"),
        anchor("P", "v"),
        anchor("v", "v"),
        anchor("l", "l"),
        anchor("c", "c"),
        anchor("q", "q"),
        anchor("f", "f"),
      ]
    );
    expect(rows(scene)).toStrictEqual([
      "P: (2, −3)",
      "v: (3, 4)",
      "l: y = 2x + 1",
      "c: (x − 1)^{2} + (y + 2)^{2} = 9",
      "q: y = x^{2} − 3x + 2",
      "f: y = 3(1 − x)",
    ]);
    expect(sceneKey(scene, {}, write)[0]).toMatchObject({
      appearance: "primary",
      kind: "label",
    });
  });

  it("reads a marker where the sliders place it now", () => {
    const scene = plane(
      [
        {
          appearance: "primary",
          id: "m",
          kind: "marker",
          x: "cos(a)",
          y: "sin(a)",
        },
      ],
      [anchor("m", "m")]
    );
    expect(rows(scene, { a: 0 })).toStrictEqual(["m: (1, 0)"]);
    expect(rows(scene, { a: Math.PI / 2 })).toStrictEqual(["m: (0, 1)"]);
  });

  it("lists a small shape's corners, an upright line and an arc's angle", () => {
    const scene = plane(
      [
        {
          appearance: "primary",
          id: "t",
          kind: "polygon",
          vertices: [
            { x: 0, y: 0 },
            { x: 3, y: 0 },
            { x: 0, y: 4 },
          ],
        },
        {
          appearance: "primary",
          id: "u",
          kind: "line",
          through: [
            { x: 3, y: 0 },
            { x: 3, y: 1 },
          ],
        },
        {
          appearance: "primary",
          center: { x: 0, y: 0 },
          id: "a",
          kind: "arc",
          radius: 1,
          startDegrees: 0,
          sweepDegrees: 60,
        },
      ],
      [anchor("t", "t"), anchor("u", "u"), anchor("a", "a")]
    );
    expect(rows(scene)).toStrictEqual([
      "t: (0, 0), (3, 0), (0, 4)",
      "u: x = 3",
      "a: 60°",
    ]);
  });

  it("shows each axis's interval when no label marks an object it can read", () => {
    const shape = {
      appearance: "primary",
      id: "s",
      kind: "polyline",
      vertices: [
        { x: 0, y: 0 },
        { x: 1, y: 1 },
        { x: 2, y: 0 },
        { x: 3, y: 1 },
        { x: 4, y: 0 },
      ],
    } as const;
    expect(rows(plane([shape], [anchor("s", "s")]))).toStrictEqual([
      "x: [−4; 4]",
      "y: [−0.5; 4]",
    ]);
    expect(rows(plane([shape]))).toStrictEqual(["x: [−4; 4]", "y: [−0.5; 4]"]);
  });

  it("reads a space scene's points, vectors and boxes, and its three axes otherwise", () => {
    const scene: SpaceVisual = {
      frame: { ...frame, z: { max: 2, min: 0 } },
      labels: [
        { at: { x: 0, y: 0, z: 0 }, key: "A", objectId: "a" },
        { at: { x: 0, y: 0, z: 0 }, key: "box", objectId: "b" },
      ],
      objects: [
        {
          appearance: "primary",
          at: { x: 1, y: 2, z: 3 },
          id: "a",
          kind: "point",
        },
        {
          appearance: "secondary",
          center: { x: 0, y: 0, z: 0 },
          id: "b",
          kind: "cuboid",
          size: { height: 2, length: 3, width: 1 },
        },
      ],
      space: "space",
      view: { kind: "fit" },
    };
    expect(rows(scene)).toStrictEqual(["A: (1, 2, 3)", "box: 3 × 2 × 1"]);
    expect(rows({ ...scene, labels: [] })).toStrictEqual([
      "x: [−4; 4]",
      "y: [−0.5; 4]",
      "z: [0; 2]",
    ]);
  });

  it("writes every curve's equation and drops a label whose formula does not parse", () => {
    const scene = plane(
      [
        {
          appearance: "primary",
          equation: "x^2 + y^2 = 4",
          id: "i",
          kind: "implicit",
        },
        {
          appearance: "primary",
          id: "r",
          inequalities: ["y < 2 * x + 1", "x >= 0"],
          kind: "region",
        },
        {
          appearance: "primary",
          id: "pa",
          kind: "parametric",
          parameter: { max: 1, min: 0 },
          x: "cos(t)",
          y: "sin(t)",
        },
        {
          angle: { max: 3, min: 0 },
          appearance: "primary",
          id: "po",
          kind: "polar",
          radius: "2 * theta",
        },
        {
          appearance: "primary",
          formula: "y^2",
          id: "fy",
          inputAxis: "y",
          kind: "function",
        },
        {
          appearance: "primary",
          coefficients: { a: 2, b: 0, c: -1 },
          domain: { max: 4, min: -4 },
          id: "qy",
          inputAxis: "y",
          kind: "quadratic",
        },
        {
          appearance: "primary",
          from: { x: 0, y: 0 },
          id: "ra",
          kind: "ray",
          through: { x: 1, y: -1 },
        },
        {
          appearance: "primary",
          from: { x: 0, y: 0 },
          id: "se",
          kind: "segment",
          to: { x: 1, y: 2 },
        },
        {
          appearance: "primary",
          center: { x: 0, y: 0 },
          id: "o",
          kind: "circle",
          radius: 2,
        },
        { appearance: "primary", formula: "2 +", id: "bad", kind: "function" },
        {
          appearance: "primary",
          id: "pt",
          kind: "path",
          points: [
            { x: "0", y: "0" },
            { x: "1", y: "1" },
          ],
        },
      ],
      [
        anchor("i", "i"),
        anchor("r", "r"),
        anchor("pa", "pa"),
        anchor("po", "po"),
        anchor("fy", "fy"),
        anchor("qy", "qy"),
        anchor("ra", "ra"),
        anchor("se", "se"),
        anchor("o", "o"),
        anchor("bad", "bad"),
        anchor("pt", "pt"),
        anchor("gone", "missing"),
      ]
    );
    expect(rows(scene)).toStrictEqual([
      "i: x^{2} + y^{2} = 4",
      "r: y < 2x + 1, x \u2265 0",
      "pa: (cos(t), sin(t))",
      "po: r = 2\u03b8",
      "fy: x = y^{2}",
      "qy: x = 2y^{2} \u2212 1",
      "ra: y = \u2212x",
      "se: (0, 0), (1, 2)",
      "o: x^{2} + y^{2} = 4",
    ]);
  });

  it("reads a space vector and segment, drops a solid, and needs no label list", () => {
    const scene: SpaceVisual = {
      frame: { ...frame, z: { max: 2, min: 0 } },
      labels: [
        { at: { x: 0, y: 0, z: 0 }, key: "v", objectId: "v" },
        { at: { x: 0, y: 0, z: 0 }, key: "s", objectId: "s" },
        { at: { x: 0, y: 0, z: 0 }, key: "l", objectId: "l" },
      ],
      objects: [
        {
          appearance: "primary",
          from: { x: 1, y: 1, z: 1 },
          id: "v",
          kind: "vector",
          to: { x: 2, y: 3, z: 4 },
        },
        {
          appearance: "primary",
          from: { x: 0, y: 0, z: 0 },
          id: "s",
          kind: "segment",
          to: { x: 1, y: 1, z: 1 },
        },
        {
          appearance: "primary",
          id: "l",
          kind: "line",
          through: [
            { x: 0, y: 0, z: 0 },
            { x: 1, y: 0, z: 0 },
          ],
        },
      ],
      space: "space",
      view: { kind: "fit" },
    };
    expect(rows(scene)).toStrictEqual([
      "v: (1, 2, 3)",
      "s: (0, 0, 0), (1, 1, 1)",
    ]);
    const { labels: _, ...unlabelled } = scene;
    expect(rows(unlabelled)).toStrictEqual([
      "x: [\u22124; 4]",
      "y: [\u22120.5; 4]",
      "z: [0; 2]",
    ]);
  });
});
