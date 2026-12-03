import { createCircleOutlinePoints } from "@repo/design-system/components/contents/mathematics/circle";
import type { RelationMapping } from "@repo/design-system/components/contents/mathematics/function/relation";
import { resolveRelation } from "@repo/design-system/components/contents/mathematics/function/relation";
import { InlineMath } from "@repo/design-system/components/markdown/math";
import {
  CoordinateControls,
  CoordinateProvider,
} from "@repo/design-system/components/three/controls";
import { CoordinateSystem } from "@repo/design-system/components/three/coordinates";
import { ThreeLabel } from "@repo/design-system/components/three/label";
import { LineEquation } from "@repo/design-system/components/three/line";
import {
  VisualCard,
  VisualCardBody,
  VisualCardFacts,
  VisualCardFooter,
  VisualCardHeader,
} from "@repo/design-system/components/visual/card";
import { VisualFact } from "@repo/design-system/components/visual/fact";
import { useRequired } from "@repo/design-system/hooks/required";
import { PLOT_COLORS } from "@repo/design-system/lib/plot";
import { Array as Arr, Effect } from "effect";
import type { ReactNode } from "react";
import { createContext, Fragment } from "react";
import { useTranslations } from "use-intl";

interface DiagramProps {
  children: ReactNode;
  description: NonNullable<ReactNode>;
  title: NonNullable<ReactNode>;
}

/** The title and description a diagram hands to the visualizer it holds. */
const DiagramContext = createContext<Omit<DiagramProps, "children"> | null>(
  null
);

/**
 * Names a relation diagram with the lesson's title and explanation. The visualizer inside draws the whole card, so
 * its footer can read the relation the diagram only wraps.
 */
export function Diagram({ title, description, children }: DiagramProps) {
  return (
    <DiagramContext value={{ description, title }}>{children}</DiagramContext>
  );
}

/** Writes items as a set, `{a, b}`, or `∅` when there are none. */
function SetOf({
  items,
}: {
  items: readonly { id: string; label: ReactNode }[];
}) {
  if (!Arr.isReadonlyArrayNonEmpty(items)) {
    return <InlineMath math="\emptyset" />;
  }
  return (
    <>
      {"{"}
      {Arr.map(items, (item, index) => (
        <Fragment key={item.id}>
          {index === 0 ? null : ", "}
          {item.label}
        </Fragment>
      ))}
      {"}"}
    </>
  );
}

interface RelationVisualizerProps {
  accessibilityLabel: string;
  /** The codomain's elements, each with the label shown beside it. */
  codomain: { id: string; label: ReactNode }[];
  codomainLabel: ReactNode;
  /** The domain's elements, in the same shape as the codomain's. */
  domain: RelationVisualizerProps["codomain"];
  domainLabel: ReactNode;
  mappings: RelationMapping[];
}

const ELLIPSE_POINTS = Arr.map(createCircleOutlinePoints(1), (point) => ({
  ...point,
  y: point.y * 2.5,
}));

/**
 * Composes set outlines, semantic labels, and exact directed mappings in the card its diagram names. The footer
 * writes the same relation as a set of ordered pairs and names its range, the codomain elements that some arrow
 * reaches.
 */
export function RelationVisualizer({
  accessibilityLabel,
  domain,
  codomain,
  mappings,
  domainLabel,
  codomainLabel,
}: RelationVisualizerProps) {
  const t = useTranslations("Common");
  const { description, title } = useRequired(
    DiagramContext,
    "RelationVisualizer"
  );
  const relation = Effect.runSync(
    resolveRelation({
      domain: Arr.map(domain, ({ id }) => id),
      codomain: Arr.map(codomain, ({ id }) => id),
      mappings,
    })
  );
  const sets = [
    {
      id: "domain",
      label: domainLabel,
      elements: domain,
      points: relation.domain,
      x: -3,
      color: PLOT_COLORS.orange,
    },
    {
      id: "codomain",
      label: codomainLabel,
      elements: codomain,
      points: relation.codomain,
      x: 3,
      color: PLOT_COLORS.fuchsia,
    },
  ];
  const pairs = Arr.map(relation.mappings, (mapping) => ({
    id: mapping.id,
    label: (
      <>
        ({domain[mapping.domainIndex].label},{" "}
        {codomain[mapping.codomainIndex].label})
      </>
    ),
  }));
  const range = Arr.filter(codomain, (_, index) =>
    Arr.some(relation.mappings, (mapping) => mapping.codomainIndex === index)
  );
  return (
    <CoordinateProvider>
      <VisualCard>
        <VisualCardHeader description={description} title={title} />
        <VisualCardBody aria-label={accessibilityLabel} render={<figure />}>
          <CoordinateSystem
            cameraPosition={[0, 3, 11]}
            cameraProjection={{ kind: "orthographic" }}
            cameraTarget={[0, 3, 0]}
            showOrigin={false}
          >
            {/* Keep every element on its arrow row, above the X axis. */}
            <group position={[0, 3, 0]}>
              {Arr.map(sets, (set) => (
                <group key={set.id}>
                  <LineEquation
                    color={set.color}
                    points={Arr.map(ELLIPSE_POINTS, (point) => ({
                      ...point,
                      x: point.x + set.x,
                    }))}
                    showPoints={false}
                    smooth={false}
                  />
                  <ThreeLabel
                    anchorY="bottom"
                    color={set.color}
                    fontSize="diagram"
                    gap={0.2}
                    position={[set.x, 2.5, 0]}
                  >
                    {set.label}
                  </ThreeLabel>
                  {Arr.map(set.points, (point, index) => (
                    <ThreeLabel
                      color={set.color}
                      fontSize="diagram"
                      key={point.id}
                      position={[point.x, point.y, point.z]}
                    >
                      {set.elements[index].label}
                    </ThreeLabel>
                  ))}
                </group>
              ))}
              {Arr.map(relation.mappings, (mapping) => (
                <LineEquation
                  color={PLOT_COLORS.orange}
                  cone={{ position: "end", size: 0.25 }}
                  key={mapping.id}
                  points={mapping.points}
                  showPoints={false}
                  smooth={false}
                />
              ))}
            </group>
          </CoordinateSystem>
          <ul className="sr-only">
            {Arr.map(relation.mappings, (mapping) => (
              <li key={mapping.id}>
                {domain[mapping.domainIndex].label} →{" "}
                {codomain[mapping.codomainIndex].label}
              </li>
            ))}
          </ul>
        </VisualCardBody>
        <CoordinateControls />
        <VisualCardFooter>
          <VisualCardFacts>
            <VisualFact label={t("pairs")} value={<SetOf items={pairs} />} />
            <VisualFact
              label={t("relation-range")}
              value={<SetOf items={range} />}
            />
          </VisualCardFacts>
        </VisualCardFooter>
      </VisualCard>
    </CoordinateProvider>
  );
}
