import type { MathVisual } from "@nakafa/aksara-contracts/math/visual";
import {
  VisualCardFacts,
  VisualCardFooter,
} from "@repo/design-system/components/visual/card";
import {
  VisualFact,
  VisualFactIndicator,
} from "@repo/design-system/components/visual/fact";
import { Array as Arr, Option } from "effect";
import { useFormatter } from "use-intl";
import { readoutValues } from "@/lib/content/renderer/client/base/visual/formula";
import { sceneKey } from "@/lib/content/renderer/client/base/visual/key";
import type { Notation } from "@/lib/content/renderer/client/base/visual/notation";
import { resolveMathAppearance } from "@/lib/content/renderer/client/base/visual/palette";
import {
  useParameters,
  useParameterValues,
} from "@/lib/content/renderer/client/base/visual/sliders";

/** Draws runs of math as text: digits and signs, variables in italics, powers raised and bases lowered. */
function NotationText({ runs }: { readonly runs: readonly Notation[] }) {
  return Arr.map(runs, (run, index) => {
    const key = `${run.kind}-${index}`;
    if (run.kind === "text") {
      return <span key={key}>{run.text}</span>;
    }
    if (run.kind === "name") {
      return <var key={key}>{run.text}</var>;
    }
    const Raise = run.kind === "sup" ? "sup" : "sub";
    return (
      <Raise key={key}>
        <NotationText runs={run.runs} />
      </Raise>
    );
  });
}

/**
 * The footer of every scene, read again whenever a slider moves: the readouts
 * it authors, each beside its rich label, or, for a scene that authors none,
 * its key (`sceneKey`), each labelled object dotted in its color beside what it
 * reads as on the axes. A scene always shows one, so its card always ends in
 * one footer band. A readout that is not finite shows a dash.
 */
export function MathFacts({ scene }: { readonly scene: MathVisual }) {
  const { labels, readouts } = useParameters();
  const scope = useParameterValues();
  const format = useFormatter();
  const write = (value: number) => format.number(value, "math");

  return (
    <VisualCardFooter>
      <VisualCardFacts>
        {Arr.isReadonlyArrayNonEmpty(readouts)
          ? Arr.map(readoutValues(readouts, scope), ({ key, value }) => (
              <VisualFact
                key={key}
                label={labels[key]}
                value={Option.match(value, {
                  onNone: () => "-",
                  onSome: write,
                })}
              />
            ))
          : Arr.map(sceneKey(scene, scope, write), (fact) => (
              <VisualFactIndicator
                indicatorColor={
                  fact.kind === "label"
                    ? resolveMathAppearance(fact.appearance)
                    : undefined
                }
                key={fact.key}
                label={
                  fact.kind === "label" ? (
                    labels[fact.key]
                  ) : (
                    <var>{fact.key}</var>
                  )
                }
                value={<NotationText runs={fact.value} />}
              />
            ))}
      </VisualCardFacts>
    </VisualCardFooter>
  );
}
