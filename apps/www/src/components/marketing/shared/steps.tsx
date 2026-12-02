import { Card } from "@repo/design-system/components/ui/card";
import type { ReactNode } from "react";

/** Ordered workflow list showing how a learner or school uses a capability step by step. */
export function StepList({ children }: { children: ReactNode }) {
  return <ol className="grid w-full gap-4 md:grid-cols-3">{children}</ol>;
}

/** One numbered step card inside a `StepList`. */
export function StepItem({ children }: { children: ReactNode }) {
  return (
    <li className="flex min-w-0">
      <Card className="w-full min-w-0">
        <div className="grid gap-2.5 px-(--card-spacing)">{children}</div>
      </Card>
    </li>
  );
}

/** Monospace step index rendered at the top of a `StepItem`. */
export function StepNumber({ value }: { value: string }) {
  return (
    <span className="text-muted-foreground font-mono text-xs font-medium tracking-wider uppercase tabular-nums">
      {value}
    </span>
  );
}

/** Short heading of one workflow step. */
export function StepTitle({ children }: { children: ReactNode }) {
  return <h3 className="text-lg font-medium text-balance">{children}</h3>;
}

/** Concise explanation of one workflow step. */
export function StepBody({ children }: { children: ReactNode }) {
  return (
    <p className="text-muted-foreground text-sm leading-relaxed text-pretty">
      {children}
    </p>
  );
}
