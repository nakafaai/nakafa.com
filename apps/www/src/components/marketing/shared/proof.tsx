import { Card } from "@repo/design-system/components/ui/card";
import type { VariantProps } from "class-variance-authority";
import { cva } from "class-variance-authority";
import type { ReactNode } from "react";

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

/** One factual metric or capability card with flat borders and monospace value. */
export function ProofCard({ children }: { children: ReactNode }) {
  return (
    <Card className="min-w-0">
      <div className="grid gap-2 px-(--card-spacing)">{children}</div>
    </Card>
  );
}

/** Monospace figure or crisp factual value inside a `ProofCard`. */
export function ProofValue({ children }: { children: ReactNode }) {
  return (
    <p className="font-mono text-2xl font-medium tracking-tight tabular-nums sm:text-3xl">
      {children}
    </p>
  );
}

/** Primary title or short label under a `ProofValue`. */
export function ProofLabel({ children }: { children: ReactNode }) {
  return <h3 className="text-base font-medium text-balance">{children}</h3>;
}

/** Supporting factual note or methodology explanation inside a `ProofCard`. */
export function ProofNote({ children }: { children: ReactNode }) {
  return (
    <p className="text-muted-foreground text-sm leading-relaxed text-pretty">
      {children}
    </p>
  );
}
