import { ArrowDown01Icon, BrainIcon } from "@hugeicons/core-free-icons";
import {
  Collapsible,
  CollapsiblePanel,
  CollapsibleTrigger,
} from "@repo/design-system/components/ui/collapsible";
import { HugeIcons } from "@repo/design-system/components/ui/huge-icons";
import { Spinner } from "@repo/design-system/components/ui/spinner";
import { useControllableState } from "@repo/design-system/hooks/controllable";
import { useRequired } from "@repo/design-system/hooks/required";
import { lineMark } from "@repo/design-system/lib/mark";
import type { NodeChildren } from "@repo/design-system/lib/render";
import { cva } from "class-variance-authority";
import { cn } from "cn";
import { DateTime, Effect, Fiber, Schema } from "effect";
import type { ComponentProps } from "react";
import {
  createContext,
  memo,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { useTranslations } from "use-intl";

const ReasoningContextValueSchema = Schema.Struct({
  duration: Schema.Finite,
  hasContent: Schema.Boolean,
  isOpen: Schema.Boolean,
  isStreaming: Schema.Boolean,
});
type ReasoningContextValue = typeof ReasoningContextValueSchema.Type;

const ReasoningContext = createContext<ReasoningContextValue | null>(null);

/** Selects one part of the surrounding reasoning state. */
function useReasoning<T>(selector: (reasoning: ReasoningContextValue) => T) {
  const value = useRequired(ReasoningContext, "useReasoning");
  return selector(value);
}

type ReasoningProps = ComponentProps<typeof Collapsible> & {
  hasContent?: boolean;
  isStreaming?: boolean;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  duration?: number;
};

const AUTO_CLOSE_DELAY = 1000;
const MS_IN_S = 1000;

const ReasoningTimingSchema = Schema.Struct({
  duration: Schema.Finite,
  isStreaming: Schema.Boolean,
  startedAt: Schema.NullOr(Schema.Finite),
});
type ReasoningTiming = typeof ReasoningTimingSchema.Type;

/**
 * How Nina thought before she answered, folded under one row that says how long she thought. It opens while she
 * streams and folds once she is done, so the answer stays first.
 */
export const Reasoning = memo(
  ({
    className,
    hasContent = true,
    isStreaming = false,
    open,
    defaultOpen = true,
    onOpenChange,
    duration: durationProp,
    children,
    ...props
  }: ReasoningProps) => {
    const [isOpen, setIsOpen] = useControllableState({
      prop: open,
      defaultProp: defaultOpen,
      ...(onOpenChange === undefined ? {} : { onChange: onOpenChange }),
    });
    const hasAutoClosedRef = useRef(false);
    const [timing, setTiming] = useState<ReasoningTiming>(() => ({
      duration: 0,
      isStreaming,
      startedAt: isStreaming
        ? DateTime.toEpochMillis(DateTime.nowUnsafe())
        : null,
    }));

    if (timing.isStreaming !== isStreaming) {
      const duration =
        isStreaming || timing.startedAt === null
          ? timing.duration
          : Math.ceil(
              (DateTime.toEpochMillis(DateTime.nowUnsafe()) -
                timing.startedAt) /
                MS_IN_S
            );

      setTiming({
        duration,
        isStreaming,
        startedAt: isStreaming
          ? DateTime.toEpochMillis(DateTime.nowUnsafe())
          : null,
      });
    }

    const duration = durationProp ?? timing.duration;

    // Auto-open when streaming starts, auto-close when streaming ends (once only)
    useEffect(() => {
      if (defaultOpen && !isStreaming && isOpen && !hasAutoClosedRef.current) {
        // Add a small delay before closing to allow user to see the content
        const timer = Effect.runFork(
          Effect.delay(
            Effect.sync(() => {
              setIsOpen(false);
              hasAutoClosedRef.current = true;
            }),
            AUTO_CLOSE_DELAY
          )
        );

        return () => {
          timer.pipe(Fiber.interrupt, Effect.runFork);
        };
      }
    }, [isStreaming, isOpen, defaultOpen, setIsOpen]);

    const reasoning = useMemo(
      () => ({ duration, hasContent, isOpen, isStreaming }),
      [duration, hasContent, isOpen, isStreaming]
    );

    function handleOpenChange(newOpen: boolean) {
      setIsOpen(newOpen);
    }

    return (
      <ReasoningContext value={reasoning}>
        <Collapsible
          className={cn("not-prose flex flex-col gap-2", className)}
          onOpenChange={handleOpenChange}
          open={isOpen}
          {...props}
        >
          {children}
        </Collapsible>
      </ReasoningContext>
    );
  }
);

type ReasoningTriggerProps = NodeChildren<
  ComponentProps<typeof CollapsibleTrigger>
>;

const ThinkingMessage = memo(() => {
  const t = useTranslations("Ai");
  const duration = useReasoning((reasoning) => reasoning.duration);
  const isStreaming = useReasoning((reasoning) => reasoning.isStreaming);
  if (isStreaming) {
    return <p>{t("thinking")}</p>;
  }
  if (duration === 0) {
    return <p>{t("thought-for-a-few-seconds")}</p>;
  }
  return <p>{t("thought-for", { duration })}</p>;
});
ThinkingMessage.displayName = "ThinkingMessage";

/** What the row says: the thought's spinner, how long it took, and the chevron of a thought that opens, its icons on its first line. */
function ReasoningSummary() {
  const hasContent = useReasoning((reasoning) => reasoning.hasContent);
  const isOpen = useReasoning((reasoning) => reasoning.isOpen);
  const isStreaming = useReasoning((reasoning) => reasoning.isStreaming);

  return (
    <>
      <span className={lineMark()}>
        <Spinner icon={BrainIcon} isLoading={isStreaming} />
      </span>
      <ThinkingMessage />
      {hasContent ? (
        <span className={lineMark()}>
          <HugeIcons
            className={cn(
              "shrink-0 transition-transform",
              isOpen ? "rotate-180" : "rotate-0"
            )}
            icon={ArrowDown01Icon}
          />
        </span>
      ) : null}
    </>
  );
}

/**
 * The row that sums a thought up. It opens the thought where it has words to show; a thought
 * without them, such as a saved one, is the same row as plain text, so nothing invites a press
 * that would open nothing.
 */
const reasoningTriggerVariants = cva(
  "text-muted-foreground flex w-fit max-w-full items-start gap-2 text-start text-sm transition-colors",
  {
    variants: {
      opens: {
        false: "",
        true: "hover:text-foreground",
      },
    },
  }
);

export const ReasoningTrigger = memo(
  ({ className, children, ...props }: ReasoningTriggerProps) => {
    const hasContent = useReasoning((reasoning) => reasoning.hasContent);

    if (!hasContent) {
      return (
        <div className={reasoningTriggerVariants({ className, opens: false })}>
          {children ?? <ReasoningSummary />}
        </div>
      );
    }

    return (
      <CollapsibleTrigger
        className={reasoningTriggerVariants({ className, opens: true })}
        {...props}
      >
        {children ?? <ReasoningSummary />}
      </CollapsibleTrigger>
    );
  }
);

type ReasoningContentProps = ComponentProps<typeof CollapsiblePanel>;

/**
 * Frames rendered reasoning; streamed and static callers choose the renderer.
 * The line on its start side begins under the trigger's icon, so the text
 * reads as a child of its row.
 */
export const ReasoningContent = memo(
  ({ className, ...props }: ReasoningContentProps) => (
    <CollapsiblePanel
      className={cn(
        "text-muted-foreground ms-2 border-s ps-4 text-sm outline-none",
        className
      )}
      {...props}
    />
  )
);

Reasoning.displayName = "Reasoning";
ReasoningTrigger.displayName = "ReasoningTrigger";
ReasoningContent.displayName = "ReasoningContent";
