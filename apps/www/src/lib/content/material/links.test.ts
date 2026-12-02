// @vitest-environment node

import { describe, expect, it } from "@effect/vitest";
import { PublicPathSchema } from "@nakafa/aksara-contracts/ids";
import { CurriculumNodeKeySchema } from "@nakafa/aksara-contracts/program/curriculum";
import { LearningProgramKeySchema } from "@nakafa/aksara-contracts/program/spec";
import type { MaterialLessonProjection } from "@nakafa/aksara-contracts/projection/material";
import { Array as Arr, Schema } from "effect";
import {
  buildMaterialLinks,
  orderMaterialLessons,
  toMaterialPlacementLinks,
} from "@/lib/content/material/links";
import type { MaterialPlacement } from "@/lib/content/material/navigation";
import { previewNextProjection, previewProjection } from "@/test/manifest";

/** Builds one test lesson projection with distinct order, path, and title. */
function makeLesson(
  order: number,
  slug: string,
  title: string,
  description?: string
): MaterialLessonProjection {
  return {
    ...previewProjection,
    metadata: {
      ...previewProjection.metadata,
      description,
      title,
    },
    order,
    publicPath: PublicPathSchema.make(
      `subjects/mathematics/function-composition-inverse-function/${slug}`
    ),
  };
}

const TrailStepSchema = Schema.Struct({
  label: Schema.String,
  publicPath: Schema.String,
});

/** Builds one test curriculum placement. */
function makePlacement(
  programKey: string,
  nodeKey: string,
  label: string,
  trail: readonly (typeof TrailStepSchema.Type)[]
): MaterialPlacement {
  return {
    context: {
      nodeKey: CurriculumNodeKeySchema.make(nodeKey),
      programKey: LearningProgramKeySchema.make(programKey),
    },
    hash: nodeKey,
    label,
    parent: {
      publicPath: PublicPathSchema.make(
        `curriculum/${programKey}/class-11/mathematics`
      ),
    },
    resolvedCanonicalPath: previewProjection.parentPath,
    trail: Arr.map(trail, (step) => ({
      label: step.label,
      publicPath: PublicPathSchema.make(step.publicPath),
    })),
  };
}

describe("material internal links", () => {
  it("orders lessons by authored order and path collation and preserves optional descriptions", () => {
    const beta = makeLesson(2, "beta", "Beta");
    const alpha = makeLesson(2, "alpha", "Alpha", "Alpha summary.");
    const first = makeLesson(1, "intro", "Intro");

    expect(orderMaterialLessons([beta, alpha, beta, first])).toEqual([
      {
        publicPath: first.publicPath,
        title: "Intro",
      },
      {
        description: "Alpha summary.",
        publicPath: alpha.publicPath,
        title: "Alpha",
      },
      {
        publicPath: beta.publicPath,
        title: "Beta",
      },
      {
        publicPath: beta.publicPath,
        title: "Beta",
      },
    ]);
  });

  it("excludes the current lesson, caps siblings at six, and maps parent topic and curricula", () => {
    const siblings = Arr.map(Arr.range(1, 9), (index) =>
      makeLesson(index, `lesson-${index}`, `Lesson ${index}`)
    );
    const current = siblings[2] ?? previewProjection;
    const duplicate = makePlacement("merdeka", "unit-1", "Functions", [
      { label: "Kurikulum Merdeka", publicPath: "curriculum/merdeka" },
      { label: "Class 11", publicPath: "curriculum/merdeka/class-11" },
      {
        label: "Mathematics",
        publicPath: "curriculum/merdeka/class-11/mathematics",
      },
    ]);
    const second = makePlacement("cambridge", "unit-2", "Functions Unit", []);

    const links = buildMaterialLinks({
      placements: [duplicate, duplicate, second],
      route: current,
      siblings: [previewNextProjection, ...siblings],
    });

    expect(links.topic).toEqual({
      publicPath: current.parentPath,
      title: current.topicTitle,
    });
    expect(links.siblings).toHaveLength(6);
    expect(
      Arr.some(links.siblings, (item) => item.publicPath === current.publicPath)
    ).toBe(false);
    expect(Arr.map(links.siblings, (item) => item.title)).toEqual([
      "Lesson 1",
      "Lesson 2",
      "Lesson 4",
      "Lesson 5",
      "Injective, Surjective, and Bijective Functions",
      "Lesson 6",
    ]);
    expect(links.curricula).toEqual([
      {
        hash: "unit-1",
        label: "Functions",
        publicPath: "curriculum/merdeka/class-11/mathematics",
        trail: "Kurikulum Merdeka / Class 11 / Mathematics",
      },
      {
        hash: "unit-2",
        label: "Functions Unit",
        publicPath: "curriculum/cambridge/class-11/mathematics",
        trail: "",
      },
    ]);
  });

  it("deduplicates curriculum placements by program and node key", () => {
    const first = makePlacement("merdeka", "node-a", "Node A", [
      { label: "Kurikulum Merdeka", publicPath: "curriculum/merdeka" },
    ]);
    const sameProgramOtherNode = makePlacement("merdeka", "node-b", "Node B", [
      { label: "Kurikulum Merdeka", publicPath: "curriculum/merdeka" },
    ]);
    const repeated = makePlacement("merdeka", "node-a", "Node A copy", [
      { label: "Kurikulum Merdeka", publicPath: "curriculum/merdeka" },
    ]);

    expect(
      toMaterialPlacementLinks([first, sameProgramOtherNode, repeated])
    ).toEqual([
      {
        hash: "node-a",
        label: "Node A",
        publicPath: "curriculum/merdeka/class-11/mathematics",
        trail: "Kurikulum Merdeka",
      },
      {
        hash: "node-b",
        label: "Node B",
        publicPath: "curriculum/merdeka/class-11/mathematics",
        trail: "Kurikulum Merdeka",
      },
    ]);
  });
});
