import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogPanel,
  DialogTitle,
} from "@repo/design-system/components/ui/dialog";
import { OptionIcon } from "@repo/design-system/components/ui/huge-icons";
import {
  Item,
  ItemContent,
  ItemDescription,
  ItemMedia,
  ItemTitle,
} from "@repo/design-system/components/ui/item";
import {
  AgentConfirmSentence,
  agentSentence,
} from "@repo/design-system/lib/confirm";
import { pressMainAction } from "@repo/design-system/lib/dialog";
import type { ComponentProps, KeyboardEvent, ReactNode } from "react";
import { useRef } from "react";
import { useTranslations } from "use-intl";

interface Props {
  /**
   * The footer's actions, the only buttons it holds: the close in the corner, a swipe or a press outside already
   * leave, so no footer repeats them with Cancel or Close. A dialog that only shows something has none, and no footer.
   */
  action?: ReactNode;
  /** The body: what the action does or takes away, or the fields it asks for. Every dialog has one. */
  children: ReactNode;
  /** The one sentence under the title that says what the dialog does; every dialog has one. */
  description: ReactNode;
  /**
   * Where focus goes on close: back to what opened the dialog, `"none"` to leave it to the caller, or the element that
   * a function returns, falling back to what opened the dialog when it returns none.
   */
  finalFocus?: ComponentProps<typeof DialogContent>["finalFocus"];
  /** Runs after the open or close animation has finished. */
  onOpenChangeComplete?: (open: boolean) => void;
  open: boolean;
  setOpen: (open: boolean) => void;
  /**
   * The size of the dialog: `wide` for a canvas such as a diagram, which takes most of a wide screen's width and
   * height and fills a body that does not scroll, so what it holds is the one thing that scrolls.
   */
  size?: ComponentProps<typeof DialogContent>["size"];
  title: ReactNode;
}

/**
 * A dialog on a wide screen and a sheet on a phone, one tree with one anatomy, as shadcn's dialog and alert dialog
 * have it: a header with the title and its sentence; a body, which every dialog has; and a footer with the caller's
 * actions alone, which a dialog that only shows something leaves out. The dialog shows its close in the top right
 * corner; the sheet closes as an iPhone sheet does, by its handle, a swipe or a press outside. That close is the one
 * way out, so no footer repeats it with Cancel or Close. The dialog draws its header and its close itself, so no
 * dialog can leave one out.
 */
export function ResponsiveDialog({
  action,
  open,
  setOpen,
  title,
  description,
  children,
  finalFocus = "trigger",
  onOpenChangeComplete,
  size = "default",
}: Props) {
  const t = useTranslations("Common");
  const opened = useRef(false);
  const footerPart = useRef<HTMLDivElement>(null);
  const pressMain = (event: KeyboardEvent<HTMLDivElement>) =>
    pressMainAction(event, footerPart.current);

  // A press on the backdrop before the dialog has finished opening is the second press of the double press
  // that opened it, so the dialog stays.
  const change = (
    next: boolean,
    details: { readonly cancel: () => void; readonly reason: string }
  ) => {
    if (details.reason === "outside-press" && !opened.current) {
      details.cancel();
      return;
    }
    setOpen(next);
  };
  const complete = (next: boolean) => {
    opened.current = next;
    onOpenChangeComplete?.(next);
  };

  return (
    <Dialog onOpenChange={change} onOpenChangeComplete={complete} open={open}>
      <DialogContent finalFocus={finalFocus} size={size}>
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          <DialogDescription>{description}</DialogDescription>
        </DialogHeader>
        <DialogPanel fill={size === "wide"} onKeyDown={pressMain}>
          {children}
        </DialogPanel>
        {action === undefined || action === null ? null : (
          <AgentConfirmSentence
            value={agentSentence(description, title, t("agent-confirm"))}
          >
            <DialogFooter ref={footerPart}>{action}</DialogFooter>
          </AgentConfirmSentence>
        )}
      </DialogContent>
    </Dialog>
  );
}

/**
 * What a dialog's action is about, the body of a confirm: the icon of its kind beside its name, and a second line
 * when one name is not enough, so the reader sees what the action changes or takes away before pressing it.
 */
export function ResponsiveDialogSubject({
  children,
  description,
  icon,
}: {
  children: ReactNode;
  description?: ReactNode;
  icon: ComponentProps<typeof OptionIcon>["icon"];
}) {
  return (
    <Item size="sm" variant="outline">
      <ItemMedia variant="icon">
        <OptionIcon icon={icon} />
      </ItemMedia>
      <ItemContent className="min-w-0">
        <ItemTitle className="line-clamp-3 wrap-anywhere" dir="auto">
          {children}
        </ItemTitle>
        {description === undefined ? null : (
          <ItemDescription className="line-clamp-2">
            {description}
          </ItemDescription>
        )}
      </ItemContent>
    </Item>
  );
}
