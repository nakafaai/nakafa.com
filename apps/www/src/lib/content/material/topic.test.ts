// @vitest-environment node

import { describe, expect, it } from "@effect/vitest";
import { PublicPathSchema } from "@nakafa/aksara-contracts/ids";
import { CurriculumNodeKeySchema } from "@nakafa/aksara-contracts/program/curriculum";
import { LearningProgramKeySchema } from "@nakafa/aksara-contracts/program/spec";
import { Array as Arr, Option, Schema } from "effect";
import type { MaterialPlacement } from "@/lib/content/material/navigation";
import {
  buildTopicBreadcrumbs,
  buildTopicSeoCopy,
  dedupeTopicPlacements,
  deriveMaterialTopicRoutes,
  readMaterialSubjectName,
  readMaterialTopicPath,
  readTopicAlternates,
} from "@/lib/content/material/topic";
import {
  previewDeProjection,
  previewIdProjection,
  previewMsProjection,
  previewProjection,
} from "@/test/manifest";

const TrailStepSchema = Schema.Struct({
  label: Schema.String,
  publicPath: Schema.String,
});

/** Builds one test curriculum placement. */
function makePlacement(
  programKey: string,
  nodeKey: string,
  trail: readonly (typeof TrailStepSchema.Type)[]
): MaterialPlacement {
  return {
    context: {
      nodeKey: CurriculumNodeKeySchema.make(nodeKey),
      programKey: LearningProgramKeySchema.make(programKey),
    },
    hash: nodeKey,
    label: "Unit",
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

describe("material topic domain helpers", () => {
  it("extracts three-segment topic paths from lesson routes and ignores shallow or malformed paths", () => {
    expect(
      readMaterialTopicPath("subjects/mathematics/circle/tangent-lines")
    ).toEqual(Option.some("subjects/mathematics/circle"));
    expect(
      readMaterialTopicPath("subjects/mathematics/circle/part/nested")
    ).toEqual(Option.some("subjects/mathematics/circle"));
    expect(readMaterialTopicPath("subjects/mathematics/circle")).toEqual(
      Option.none()
    );
    expect(readMaterialTopicPath("subjects//circle/basics")).toEqual(
      Option.none()
    );
  });

  it("derives sorted unique topic routes with the latest lesson modification date", () => {
    expect(
      deriveMaterialTopicRoutes([
        {
          lastModified: "2026-06-01",
          publicPath: "subjects/mathematics/vectors/dot-product",
        },
        {
          lastModified: "2026-08-15",
          publicPath: "subjects/mathematics/circle/tangents",
        },
        {
          lastModified: "2026-07-01",
          publicPath: "subjects/mathematics/circle/basics",
        },
        {
          lastModified: "2026-09-01",
          publicPath: "subjects/mathematics/circle/chords",
        },
        {
          lastModified: "2026-05-01",
          publicPath: "subjects/mathematics/incomplete",
        },
      ])
    ).toEqual([
      {
        lastModified: "2026-09-01",
        path: "/subjects/mathematics/circle",
      },
      {
        lastModified: "2026-06-01",
        path: "/subjects/mathematics/vectors",
      },
    ]);
  });

  it("translates known material domains and falls back to formatting the subject slug", () => {
    expect(
      readMaterialSubjectName(
        "lesson.mathematics.circle",
        "matematika",
        (domain) => `translated:${domain}`
      )
    ).toBe("translated:mathematics");
    expect(
      readMaterialSubjectName(
        "lesson.astronomy.orbits",
        "earth-science",
        (domain) => `translated:${domain}`
      )
    ).toBe("Earth Science");
  });

  it("deduplicates topic placements and orders them by catalog priority", () => {
    const cambridge = makePlacement("cambridge", "n1", []);
    const merdeka = makePlacement("merdeka", "n1", []);
    const merdekaDuplicate = makePlacement("merdeka", "n1", []);

    expect(
      dedupeTopicPlacements(
        [cambridge, merdeka, merdekaDuplicate],
        ["merdeka", "cambridge"]
      )
    ).toEqual([merdeka, cambridge]);
  });

  it("builds bidirectional hreflang alternates from unique locale counterparts", () => {
    const alternates = readTopicAlternates(previewProjection, [
      previewProjection,
      previewProjection,
      previewIdProjection,
      previewDeProjection,
      previewMsProjection,
    ]);

    expect(alternates).toEqual([
      {
        href: "https://nakafa.com/en/subjects/mathematics/function-composition-inverse-function",
        hreflang: "en",
      },
      {
        href: "https://nakafa.com/id/materi/matematika/fungsi-komposisi-dan-fungsi-invers",
        hreflang: "id",
      },
      {
        href: "https://nakafa.com/de/faecher/mathematik/funktionskomposition-und-umkehrfunktion",
        hreflang: "de",
      },
      {
        href: "https://nakafa.com/ms/subjek/matematik/fungsi-gubahan-dan-fungsi-songsang",
        hreflang: "ms",
      },
      {
        href: "https://nakafa.com/en/subjects/mathematics/function-composition-inverse-function",
        hreflang: "x-default",
      },
    ]);
  });

  it("builds breadcrumbs through the lead curriculum trail or directly from the curriculum index", () => {
    const withPlacement = buildTopicBreadcrumbs({
      homeLabel: "Home",
      locale: "en",
      placements: [
        makePlacement("merdeka", "unit-1", [
          { label: "Kurikulum Merdeka", publicPath: "curriculum/merdeka" },
          { label: "Class 11", publicPath: "curriculum/merdeka/class-11" },
          {
            label: "Mathematics",
            publicPath: "curriculum/merdeka/class-11/mathematics",
          },
        ]),
      ],
      subjectLabel: "Curricula",
      topicPath: "subjects/mathematics/circle",
      topicTitle: "Circle",
    });

    expect(withPlacement.entries).toEqual([
      {
        "@type": "ListItem",
        item: "https://nakafa.com/en",
        name: "Home",
        position: 1,
      },
      {
        "@type": "ListItem",
        item: "https://nakafa.com/en/curriculum",
        name: "Curricula",
        position: 2,
      },
      {
        "@type": "ListItem",
        item: "https://nakafa.com/en/curriculum/merdeka",
        name: "Kurikulum Merdeka",
        position: 3,
      },
      {
        "@type": "ListItem",
        item: "https://nakafa.com/en/curriculum/merdeka/class-11",
        name: "Class 11",
        position: 4,
      },
      {
        "@type": "ListItem",
        item: "https://nakafa.com/en/curriculum/merdeka/class-11/mathematics",
        name: "Mathematics",
        position: 5,
      },
      {
        "@type": "ListItem",
        item: "https://nakafa.com/en/subjects/mathematics/circle",
        name: "Circle",
        position: 6,
      },
    ]);
    expect(withPlacement.trail).toHaveLength(3);

    const withoutPlacement = buildTopicBreadcrumbs({
      homeLabel: "Beranda",
      locale: "id",
      placements: [],
      subjectLabel: "Kurikulum",
      topicPath: "materi/matematika/lingkaran",
      topicTitle: "Lingkaran",
    });

    expect(withoutPlacement.entries).toHaveLength(3);
    expect(withoutPlacement.trail).toEqual([]);
  });

  it("builds unique SEO copy from lead curriculum context or subject fallback", () => {
    const translate: Parameters<typeof buildTopicSeoCopy>[0]["translate"] = {
      description: ({ context, count, sample, topic }) =>
        `Study ${topic} in ${context} (${count}): ${sample}.`,
      lessonCount: (count) => `${count} Lessons`,
    };

    const placed = buildTopicSeoCopy({
      lessons: [
        { title: "Circle Basics" },
        { title: "Arcs and Chords" },
        { title: "Tangent Lines" },
      ],
      locale: "en",
      placements: [
        makePlacement("merdeka", "unit-1", [
          { label: "Kurikulum Merdeka", publicPath: "curriculum/merdeka" },
          { label: "Class 11", publicPath: "curriculum/merdeka/class-11" },
          {
            label: "Mathematics",
            publicPath: "curriculum/merdeka/class-11/mathematics",
          },
        ]),
      ],
      subjectTitle: "Mathematics",
      topicTitle: "Circle",
      translate,
    });

    expect(placed).toEqual({
      description:
        "Study Circle in Mathematics Class 11 (3): Circle Basics and Arcs and Chords.",
      titleParts: ["Circle", "Mathematics Class 11", "3 Lessons"],
    });

    const unplaced = buildTopicSeoCopy({
      lessons: [{ title: "Direct Variation" }],
      locale: "en",
      placements: [],
      subjectTitle: "Mathematics",
      topicTitle: "Variation",
      translate,
    });

    expect(unplaced).toEqual({
      description: "Study Variation in Mathematics (1): Direct Variation.",
      titleParts: ["Variation", "Mathematics", "1 Lessons"],
    });
  });
});
