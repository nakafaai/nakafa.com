import { assert, describe, it } from "@effect/vitest";
import { Array as Arr, Effect } from "effect";
import { parseSources } from "#scripts/check/source";
import {
  inspectVisualFooters,
  inspectVisualSource,
} from "#scripts/check/visuals";

const VISUAL = "packages/design-system/components/contents/example.tsx";
const HEADLESS =
  "a VisualCard has no VisualCardHeader. Every visual names what it shows: draw a VisualCardHeader with its title and description first in the card, or in what a frame that places its children receives.";
const FOOTER_RULE =
  "A VisualCard holds exactly one footer band (VisualCardFooter with structured key-value VisualCardFacts, or VisualCardTable) on every path it renders: never none, never a band behind && or in a component that may return null, never stacked double footers, VisualCardNote, or plain-text paragraphs.";
const BARE = `a VisualCard can render without a footer band. ${FOOTER_RULE}`;
const MATH_RULE =
  "Render mathematical and chemical expressions with KaTeX (<InlineMath> or <BlockMath>), never with HTML <var>/<sup>/<sub> tags or plain Unicode math symbols in JSX.";
const FACTS = "packages/design-system/components/contents/facts.tsx";

/** Inspects modules with the footer policy alone, which follows components across them. */
function inspectFooters(sources: Parameters<typeof parseSources>[0]) {
  return parseSources(sources).pipe(
    Effect.map(({ modules }) => inspectVisualFooters(modules)),
    Effect.scoped
  );
}

/** Inspects one module with the visual card policy alone. */
function inspect(sourceText: string, file = VISUAL) {
  return parseSources([{ file, sourceText }]).pipe(
    Effect.map(({ modules }) =>
      Arr.flatMap(modules, (parsed) =>
        inspectVisualSource(parsed.file, parsed.sourceFile)
      )
    ),
    Effect.scoped
  );
}

describe("Visual card source policy", () => {
  it.effect(
    "rejects a card without a header and a header without its words",
    () =>
      Effect.gen(function* () {
        assert.deepStrictEqual(
          yield* inspect(`
export function Scene({ children }) {
  return (
    <>
      <VisualCard><VisualCardBody /></VisualCard>
      <VisualCard>
        <VisualCardHeader title={title} />
        <VisualCardBody />
      </VisualCard>
      <VisualCardHeader description={description} />
    </>
  );
}`),
          [
            `${VISUAL}:5: a VisualCard has no VisualCardHeader. Every visual names what it shows: draw a VisualCardHeader with its title and description first in the card, or in what a frame that places its children receives.`,
            `${VISUAL}:7: a VisualCardHeader has no description. Every visual's header takes its title and its description.`,
            `${VISUAL}:10: a VisualCardHeader has no title. Every visual's header takes its title and its description.`,
          ]
        );
      })
  );

  it.effect(
    "judges a frame that places its children at each usage, which writes the header",
    () =>
      Effect.gen(function* () {
        assert.deepStrictEqual(
          yield* inspect(`
function UnitCircleFrame({ children }) {
  return (
    <VisualCard>
      {children}
      <Content />
    </VisualCard>
  );
}
export function UnitCircle({ description, title }) {
  return (
    <UnitCircleFrame>
      <VisualCardHeader description={description} title={title} />
    </UnitCircleFrame>
  );
}
export function UnitCircleCard() {
  return <UnitCircleFrame>{header}</UnitCircleFrame>;
}
export default function () {
  return <VisualCard>{children}</VisualCard>;
}
const frame = ({ children }) => <VisualCard>{children}</VisualCard>;`),
          [
            `${VISUAL}:18: ${HEADLESS}`,
            `${VISUAL}:21: ${HEADLESS}`,
            `${VISUAL}:23: ${HEADLESS}`,
          ]
        );
      })
  );

  it.effect(
    "accepts a card that names what it shows, and a module the rule does not judge",
    () =>
      Effect.gen(function* () {
        assert.deepStrictEqual(
          yield* inspect(`
export function Scene() {
  return (
    <VisualCard>
      <VisualCardHeader description={description} title={title} />
      <VisualCardBody />
    </VisualCard>
  );
}`),
          []
        );
        assert.deepStrictEqual(
          yield* inspect(
            "export const card = <VisualCard />;",
            "packages/design-system/components/visual/example.ts"
          ),
          []
        );
      })
  );

  it.effect(
    "rejects double footers, VisualCardNote, and plain-text footers while allowing one structured footer per card",
    () =>
      Effect.gen(function* () {
        assert.deepStrictEqual(
          yield* inspect(`
export function Broken() {
  return (
    <VisualCardNoteProvider note="bad">
      <VisualCard>
        <VisualCardHeader description="Desc" title="Title" />
        <VisualCardBody />
        <VisualCardTable />
        <VisualCardFooter>
          <p>Plain sentence</p>
          Loose text
          {"Quoted text"}
        </VisualCardFooter>
        <VisualCardNote>Extra note</VisualCardNote>
      </VisualCard>
      <VisualCard>
        <VisualCardHeader description="Outer" title="Outer" />
        <VisualCardBody>
          <VisualCard>
            <VisualCardHeader description="Inner" title="Inner" />
            <VisualCardBody />
            {true && <VisualCardFooter />}
          </VisualCard>
        </VisualCardBody>
        <VisualCardFooter>
          <VisualCardFacts>
            <VisualFact label="Key" value="Value" />
          </VisualCardFacts>
        </VisualCardFooter>
      </VisualCard>
    </VisualCardNoteProvider>
  );
}`),
          [
            `${VISUAL}:4: <VisualCardNoteProvider> is banned. ${FOOTER_RULE}`,
            `${VISUAL}:14: <VisualCardNote> is banned. ${FOOTER_RULE}`,
            `${VISUAL}:9: a VisualCard has multiple footer bands. ${FOOTER_RULE}`,
            `${VISUAL}:10: a VisualCardFooter holds plain text instead of structured key-value VisualCardFacts. ${FOOTER_RULE}`,
            `${VISUAL}:11: a VisualCardFooter holds plain text instead of structured key-value VisualCardFacts. ${FOOTER_RULE}`,
            `${VISUAL}:12: a VisualCardFooter holds plain text instead of structured key-value VisualCardFacts. ${FOOTER_RULE}`,
          ]
        );
      })
  );

  it.effect(
    "accepts a card whose footer band renders on every path, in it, in a component it draws, or in both branches",
    () =>
      Effect.gen(function* () {
        assert.deepStrictEqual(
          yield* inspectFooters([
            {
              file: FACTS,
              sourceText: `
export function SharedFacts() {
  return <VisualCardFooter><VisualCardFacts /></VisualCardFooter>;
}`,
            },
            {
              file: VISUAL,
              sourceText: `
import { SharedFacts } from "@repo/design-system/components/contents/facts";
function LocalFacts({ open }) {
  return open ? <VisualCardTable /> : <VisualCardFooter />;
}
export function Direct() {
  return <VisualCard><VisualCardBody /><VisualCardFooter /></VisualCard>;
}
export function Local() {
  return <VisualCard><VisualCardBody /><LocalFacts open /></VisualCard>;
}
export function Imported() {
  return <VisualCard><VisualCardBody /><>{<SharedFacts />}</></VisualCard>;
}
export function Branches({ open }) {
  return <VisualCard>{open ? <VisualCardTable /> : <VisualCardFooter />}</VisualCard>;
}
export function Wrapped() {
  return <VisualCard><svg:rect />{(<VisualCardFooter />)}</VisualCard>;
}
function Frame({ children }) {
  return <VisualCard>{children}</VisualCard>;
}
export function Framed() {
  return <Frame><VisualCardBody /><VisualCardFooter /></Frame>;
}`,
            },
          ]),
          []
        );
      })
  );

  it.effect("rejects a card that can render without a footer band", () =>
    Effect.gen(function* () {
      assert.deepStrictEqual(
        yield* inspectFooters([
          {
            file: VISUAL,
            sourceText: `
function MaybeFacts({ items }) {
  if (items.length === 0) {
    return null;
  }
  return <VisualCardFooter />;
}
export function Missing() {
  return <VisualCard><VisualCardBody /></VisualCard>;
}
export function Behind({ open }) {
  return <VisualCard>{open && <VisualCardFooter />}</VisualCard>;
}
export function Half({ open }) {
  return <VisualCard>{open ? <VisualCardFooter /> : null}</VisualCard>;
}
export function Early({ items }) {
  return <VisualCard><MaybeFacts items={items} /></VisualCard>;
}
export function Outer() {
  return (
    <VisualCard>
      <VisualCardBody><VisualCard><VisualCardFooter /></VisualCard></VisualCardBody>
    </VisualCard>
  );
}
function Frame({ children }) {
  return <VisualCard>{children}</VisualCard>;
}
export function Framed() {
  return <Frame><VisualCardBody /></Frame>;
}
function Unused({ children }) {
  return <VisualCard>{children}</VisualCard>;
}
function Loop() {
  return <Loop />;
}
export function Looped() {
  return <VisualCard>{/* no band */}<Loop /></VisualCard>;
}`,
          },
        ]),
        [
          `${VISUAL}:9: ${BARE}`,
          `${VISUAL}:12: ${BARE}`,
          `${VISUAL}:15: ${BARE}`,
          `${VISUAL}:18: ${BARE}`,
          `${VISUAL}:22: ${BARE}`,
          `${VISUAL}:31: ${BARE}`,
          `${VISUAL}:34: ${BARE}`,
          `${VISUAL}:40: ${BARE}`,
        ]
      );
    })
  );
  it.effect(
    "rejects HTML math tags and plain Unicode math symbols in content and renderer JSX",
    () =>
      Effect.gen(function* () {
        assert.deepStrictEqual(
          yield* inspect(
            `
export function BadMath() {
  return (
    <div>
      <var>x</var>
      <sup>2</sup>
      <sub>0</sub>
      <span>50×</span>
    </div>
  );
}`,
            "apps/www/src/lib/content/renderer/example.tsx"
          ),
          [
            `apps/www/src/lib/content/renderer/example.tsx:5: <var> is banned in content and visual renderers. ${MATH_RULE}`,
            `apps/www/src/lib/content/renderer/example.tsx:6: <sup> is banned in content and visual renderers. ${MATH_RULE}`,
            `apps/www/src/lib/content/renderer/example.tsx:7: <sub> is banned in content and visual renderers. ${MATH_RULE}`,
            `apps/www/src/lib/content/renderer/example.tsx:8: plain Unicode math symbol in JSX text. ${MATH_RULE}`,
          ]
        );
        assert.deepStrictEqual(
          yield* inspect(
            `
export function NonContent() {
  return <span><sup>2</sup>50×</span>;
}`,
            "apps/www/src/components/example.tsx"
          ),
          []
        );
      })
  );
});
