import type { JointKind } from "@repo/design-system/components/contents/biology/joint/model";
import {
  ELBOW_INSERTION,
  SHOULDER_INSERTION,
} from "@repo/design-system/components/contents/biology/joint/skeleton";
import type { Synovial } from "@repo/design-system/components/contents/biology/joint/tissue";
import type { CoordinateFrame } from "@repo/design-system/components/three/frame";
import { Schema } from "effect";
import { Vector3 } from "three";

const CalloutSideSchema = Schema.Literals(["bottom", "left", "right", "top"]);

/** Which edge of a callout label its leader line leaves from. */
export type CalloutSide = typeof CalloutSideSchema.Type;

const PointTupleSchema = Schema.Tuple([
  Schema.Finite,
  Schema.Finite,
  Schema.Finite,
]);

const CalloutPlacementSchema = Schema.Struct({
  at: PointTupleSchema,
  side: CalloutSideSchema,
  target: PointTupleSchema,
});

/** Where a joint part's label stands, the edge its leader leaves from, and the point it names. */
type CalloutPlacement = typeof CalloutPlacementSchema.Type;

/**
 * The muscle that moves each synovial joint: where it starts on the bone
 * that stays still, where its tendon grips the bone that moves (in that
 * bone's own frame), the place its tendon heads for, its tendon's length,
 * and its belly's thickness at its resting length.
 */
export const MUSCLE: Record<
  Synovial,
  {
    readonly girth: number;
    readonly grip: Vector3;
    readonly origin: Vector3;
    readonly rest: number;
    readonly tendon: number;
    readonly towards: Vector3;
  }
> = {
  ballSocket: {
    girth: 0.058,
    grip: new Vector3(...SHOULDER_INSERTION),
    origin: new Vector3(-0.54, 0.17, -0.02),
    rest: 0.5,
    tendon: 0.22,
    towards: new Vector3(-0.3, 0.33, 0),
  },
  hinge: {
    girth: 0.062,
    grip: new Vector3(...ELBOW_INSERTION),
    origin: new Vector3(-0.52, 0.115, 0.03),
    rest: 0.55,
    tendon: 0.22,
    towards: new Vector3(-0.3, 0.22, 0.05),
  },
};

/** The parts of a synovial joint that stay still, whose names stand beside their anatomy on short leaders. */
export const STILL = [
  "muscle",
  "bone",
  "cartilage",
  "ligament",
  "membrane",
  "fluid",
] as const;

/**
 * Where each still part's name stands, the edge its leader leaves from, and
 * the point it names. Labels fan clockwise around the specimen inside its
 * horizontal span so no two leaders cross and the specimen stays large on
 * both narrow phones and wide screens.
 */
export const NAMES: Record<
  Synovial,
  Readonly<Record<(typeof STILL)[number], CalloutPlacement>>
> = {
  ballSocket: {
    bone: { at: [-0.3, -0.17, 0], side: "top", target: [-0.3, -0.08, 0] },
    cartilage: {
      at: [0.18, -0.22, 0.115],
      side: "left",
      target: [-0.065, -0.03, 0.115],
    },
    fluid: {
      at: [0.14, -0.35, 0.03],
      side: "left",
      target: [-0.02, -0.125, 0.03],
    },
    ligament: {
      at: [-0.21, -0.33, 0.04],
      side: "right",
      target: [-0.14, -0.13, 0.04],
    },
    membrane: {
      at: [-0.07, -0.46, -0.05],
      side: "right",
      target: [-0.05, -0.155, -0.05],
    },
    muscle: {
      at: [-0.36, 0.3, -0.02],
      side: "bottom",
      target: [-0.36, 0.21, -0.02],
    },
  },
  hinge: {
    bone: { at: [-0.38, -0.14, 0], side: "top", target: [-0.38, -0.05, 0] },
    cartilage: {
      at: [0.18, -0.33, 0.09],
      side: "left",
      target: [0.03, -0.06, 0.09],
    },
    fluid: {
      at: [-0.07, -0.43, -0.1],
      side: "right",
      target: [-0.04, -0.14, -0.11],
    },
    ligament: {
      at: [0.23, -0.18, 0.14],
      side: "left",
      target: [0.06, 0.04, 0.14],
    },
    membrane: {
      at: [-0.19, -0.3, -0.1],
      side: "right",
      target: [-0.12, -0.11, -0.11],
    },
    muscle: {
      at: [-0.36, 0.29, 0.03],
      side: "bottom",
      target: [-0.36, 0.17, 0.03],
    },
  },
};

/**
 * The true reachable bounding box of the moving bone in each joint's own
 * anatomy units, so the camera fits the actual range of motion without
 * reserving an unreachable 360-degree sweep.
 */
export const MOVING_BOUNDS: Record<Synovial | "disc", CoordinateFrame> = {
  ballSocket: {
    x: { max: 0.53, min: -0.12 },
    y: { max: 0.36, min: -0.18 },
    z: { max: 0.34, min: -0.24 },
  },
  disc: {
    x: { max: 0.42, min: -0.42 },
    y: { max: 0.31, min: 0.04 },
    z: { max: 0.22, min: -0.68 },
  },
  hinge: {
    x: { max: 0.53, min: -0.32 },
    y: { max: 0.48, min: -0.18 },
    z: { max: 0.16, min: -0.1 },
  },
};

/**
 * How many scene units one unit of a joint's anatomy is drawn at, so the
 * specimen fills the frame beside names of the stage's own reading size.
 */
export const SCALE = 3.5;

/** How thick a tendon is drawn. */
export const CORD = 0.019;

/** How far the camera stands from each joint, so the joint and all it can reach fill the frame. */
export const DISTANCE: Record<JointKind, number> = {
  ballSocket: 8.4,
  disc: 6.3,
  hinge: 8.4,
  suture: 8.4,
};
