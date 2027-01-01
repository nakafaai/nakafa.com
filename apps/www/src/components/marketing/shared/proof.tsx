import { Card } from "@repo/design-system/components/ui/card";
import type { VariantProps } from "class-variance-authority";
import { cva } from "class-variance-authority";
import { Array as Arr, Schema } from "effect";
import type { ReactNode } from "react";

const ProofEntrySchema = Schema.Struct({
  key: Schema.String,
  label: Schema.String,
  note: Schema.String,
  value: Schema.String,
  /** The far end of a figure that spans two stages, drawn on its own line under `value`. */
  to: Schema.optional(Schema.String),
});

type ProofEntry = typeof ProofEntrySchema.Type;

const proofGridVariants = cva("grid w-full gap-4", {
  defaultVariants: { columns: 3 },
  variants: {
    columns: {
      2: "sm:grid-cols-2",
      3: "sm:grid-cols-2 lg:grid-cols-3",
      4: "sm:grid-cols-2 lg:grid-cols-4",
    },
  },
});

/** Width container for a factual proof section composed inside `MarketingSection`. */
export function ProofContainer({ children }: { children: ReactNode }) {
  return <div className="mx-auto grid w-full max-w-6xl gap-10">{children}</div>;
}

/** Section header for a proof band, pairing a balanced H2 with optional lead copy. */
export function ProofHeader({
  children,
  titleId,
  title,
}: {
  children?: ReactNode;
  title: string;
  titleId?: string;
}) {
  return (
    <div className="grid max-w-2xl gap-3">
      <h2
        className="text-3xl tracking-tight text-balance sm:text-4xl"
        id={titleId}
      >
        {title}
      </h2>
      {children}
    </div>
  );
}

/** Flat 2D responsive grid of factual proof cards. */
export function ProofGrid({
  children,
  columns,
}: {
  children: ReactNode;
} & VariantProps<typeof proofGridVariants>) {
  return <div className={proofGridVariants({ columns })}>{children}</div>;
}

/** Renders a list of factual proof cards with flat borders and monospace figures. */
export function ProofItems({ items }: { items: readonly ProofEntry[] }) {
  return (
    <>
      {Arr.map(items, (item) => (
        <Card className="min-w-0" key={item.key}>
          <div className="grid gap-2 px-(--card-spacing)">
            <p className="grid font-mono text-2xl font-medium tracking-tight tabular-nums sm:text-3xl">
              <span>{item.value}</span>
              {item.to === undefined ? null : <span>{item.to}</span>}
            </p>
            <h3 className="text-base font-medium text-balance">{item.label}</h3>
            <p className="text-muted-foreground text-sm leading-relaxed text-pretty">
              {item.note}
            </p>
          </div>
        </Card>
      ))}
    </>
  );
}
