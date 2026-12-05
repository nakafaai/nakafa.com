import { Button } from "@repo/design-system/components/ui/button";
import { Input } from "@repo/design-system/components/ui/input";
import { POPUP_PLACE } from "@repo/design-system/components/ui/popup-place";
import { Textarea } from "@repo/design-system/components/ui/textarea";
import type { Button as ButtonPrimitive } from "@ui-sdk/react/button";
import type { VariantProps } from "class-variance-authority";
import { cva } from "class-variance-authority";
import { cn } from "cn";

/** Returns the single focusable control owned by one input group. */
function getInputGroupControl(parentElement: HTMLElement | null) {
  return parentElement?.querySelector<HTMLElement>(
    '[data-input-group="control"]'
  );
}

/**
 * A field with something attached to its edge: an icon, a prefix, or a button such as Send or Clear, all inside one
 * border.
 */
function InputGroup({ className, ...props }: React.ComponentProps<"fieldset">) {
  return (
    <fieldset
      className={cn(
        "group/input-group border-input relative flex w-full items-center rounded-md border shadow-xs transition-[color,box-shadow] ease-out outline-none",
        // Chrome lays a fieldset's content out at its own height, not the fieldset's, until its minimum block size is 0.
        "h-9 min-h-0 min-w-0 has-[>textarea]:h-auto",

        // Variants based on alignment. A control finds its addon among its siblings, on either side: a rule whose
        // subject sits under a :has() restyles the whole page on every element inserted (ADR 0039).
        "[&>[data-align=inline-start]~[data-input-group=control]]:pl-2 [&>[data-input-group=control]:has(~[data-align=inline-start])]:pl-2",
        "[&>[data-align=inline-end]~[data-input-group=control]]:pr-2 [&>[data-input-group=control]:has(~[data-align=inline-end])]:pr-2",
        "has-[>[data-align=block-start]]:h-auto has-[>[data-align=block-start]]:flex-col [&>[data-align=block-start]~[data-input-group=control]]:pb-3 [&>[data-input-group=control]:has(~[data-align=block-start])]:pb-3",
        "has-[>[data-align=block-end]]:h-auto has-[>[data-align=block-end]]:flex-col [&>[data-align=block-end]~[data-input-group=control]]:pt-3 [&>[data-input-group=control]:has(~[data-align=block-end])]:pt-3",
        "has-[>[data-input-group=control]]:[--input-group-addon-space:--spacing(2.5)]",

        // Focus state.
        "has-[[data-input-group=control]:focus-visible]:border-ring has-[[data-input-group=control]:focus-visible]:ring-ring/50 has-[[data-input-group=control]:focus-visible]:ring-3",

        // Error state.
        "has-[[data-slot][aria-invalid=true]]:border-destructive has-[[data-slot][aria-invalid=true]]:ring-destructive/20 dark:has-[[data-slot][aria-invalid=true]]:ring-destructive/40",

        className
      )}
      data-slot="input-group"
      {...props}
    />
  );
}

const inputGroupAddonVariants = cva(
  "text-muted-foreground flex h-auto cursor-text items-center justify-center gap-2 py-1.5 text-sm font-medium select-none group-data-[disabled=true]/input-group:opacity-50 [&>kbd]:rounded-[calc(var(--radius)-5px)] [&>svg:not([class*='size-'])]:size-4",
  {
    variants: {
      align: {
        "inline-start":
          "order-first pl-3 has-[>button]:ml-[-0.45rem] has-[>kbd]:ml-[-0.35rem]",
        "inline-end":
          "order-last pr-3 has-[>button]:mr-[-0.45rem] has-[>kbd]:mr-[-0.35rem]",
        "block-start":
          "order-first w-full justify-start px-3 pt-[var(--input-group-addon-space,--spacing(3))] [.border-b]:pb-3",
        "block-end":
          "order-last w-full justify-start px-3 pb-[var(--input-group-addon-space,--spacing(3))] [.border-t]:pt-3",
      },
    },
    defaultVariants: {
      align: "inline-start",
    },
  }
);

/**
 * What a press in an addon leaves alone: a control of its own, and a popup an addon's control opened. A popup renders
 * in place beside its trigger (ADR 0049), so its presses bubble through the addon, and the focus a press there takes,
 * such as an emoji chooser's search, must stay in the popup.
 */
const ADDON_OWNS_PRESS = `button, a, input, textarea, select, [contenteditable], ${POPUP_PLACE}`;

function InputGroupAddon({
  className,
  align = "inline-start",
  ...props
}: React.ComponentProps<"div"> & VariantProps<typeof inputGroupAddonVariants>) {
  // Addons are rendered after the single control in DOM order. The `align`
  // prop handles visual positioning while the addon forwards a press on its
  // own surface, between its controls, to the group's focusable control.
  return (
    <div
      className={cn(inputGroupAddonVariants({ align }), className)}
      data-align={align}
      data-slot="input-group-addon"
      onPointerDown={(event) => {
        if (
          event.target instanceof Element &&
          event.target.closest(ADDON_OWNS_PRESS)
        ) {
          return;
        }

        getInputGroupControl(event.currentTarget.parentElement)?.focus();
      }}
      {...props}
    />
  );
}

const inputGroupButtonVariants = cva(
  "flex items-center gap-2 text-sm shadow-none",
  {
    variants: {
      size: {
        sm: "h-8 gap-1.5 rounded-md px-2.5 has-[>svg]:px-2.5",
        "icon-sm": "size-8 p-0 has-[>svg]:p-0",
        icon: "size-9 p-0 has-[>svg]:p-0",
      },
    },
    defaultVariants: {
      size: "sm",
    },
  }
);

/**
 * A button inside an input group. An icon size draws an icon alone, so it requires the `tooltip` that names its
 * action, as every icon button does.
 */
function InputGroupButton({
  className,
  type = "button",
  variant = "ghost",
  ...props
}: React.ComponentProps<typeof ButtonPrimitive> &
  Pick<React.ComponentProps<typeof Button>, "variant"> &
  (
    | {
        size: Extract<
          NonNullable<VariantProps<typeof inputGroupButtonVariants>["size"]>,
          `icon${string}`
        >;
        /** The action of the icon in words, shown on hover and focus and read as the button's name. */
        tooltip: string;
      }
    | { size?: "sm"; tooltip?: string }
  )) {
  const classes = cn(inputGroupButtonVariants({ size: props.size }), className);
  if (props.size === "icon" || props.size === "icon-sm") {
    return (
      <Button
        className={classes}
        data-size={props.size}
        type={type}
        variant={variant}
        {...props}
      />
    );
  }

  return (
    <Button
      className={classes}
      data-size={props.size ?? "sm"}
      type={type}
      variant={variant}
      {...props}
    />
  );
}

function InputGroupText({ className, ...props }: React.ComponentProps<"span">) {
  return (
    <span
      className={cn(
        "text-muted-foreground flex items-center gap-2 text-sm [&_svg]:pointer-events-none [&_svg:not([class*='size-'])]:size-4",
        className
      )}
      {...props}
    />
  );
}

function InputGroupInput({
  className,
  ...props
}: React.ComponentProps<typeof Input>) {
  return (
    <Input
      className={cn(
        "flex-1 rounded-none border-0 bg-transparent shadow-none focus-visible:ring-0 dark:bg-transparent",
        className
      )}
      data-input-group="control"
      {...props}
    />
  );
}

function InputGroupTextarea({
  className,
  ...props
}: React.ComponentProps<typeof Textarea>) {
  return (
    <Textarea
      className={cn(
        "flex-1 rounded-none border-0 bg-transparent py-3 shadow-none focus-visible:ring-0 dark:bg-transparent",
        className
      )}
      data-input-group="control"
      {...props}
    />
  );
}

export {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
  InputGroupText,
  InputGroupTextarea,
};
