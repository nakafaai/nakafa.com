import {
  CenterFocusIcon,
  PauseIcon,
  PlayIcon,
  RotateCcwIcon,
  StopIcon,
} from "@hugeicons/core-free-icons";
import { Button } from "@repo/design-system/components/ui/button";
import { DropdownMenuItem } from "@repo/design-system/components/ui/dropdown-menu";
import { HugeIcons } from "@repo/design-system/components/ui/huge-icons";
import {
  useVisual,
  VisualCardActions,
  VisualCardMenu,
} from "@repo/design-system/components/visual/card";
import type { ReactNode } from "react";
import { useTranslations } from "use-intl";

/**
 * Starts the scene moving by itself, or pauses it. It has the look of every
 * other scene action, since a page keeps one primary button: its icon shows
 * play or pause. It is a toggle: its name stays "Play" and `aria-pressed` says
 * whether the scene plays. One toggle, rather than a play and a pause button
 * of which one is always disabled, keeps the band to three buttons that fit
 * the smallest phone at 200% text.
 */
function VisualCardPlay() {
  const t = useTranslations("Common");
  const { playing, togglePlaying } = useVisual((state) => ({
    playing: state.playing,
    togglePlaying: state.togglePlaying,
  }));

  return (
    <Button
      aria-pressed={playing}
      onClick={togglePlaying}
      size="icon"
      tooltip={t("play")}
      variant="secondary"
    >
      <HugeIcons icon={playing ? PauseIcon : PlayIcon} />
    </Button>
  );
}

/** Pauses the scene and rewinds its animations to their opening frame, leaving the camera where it is. */
function VisualCardStop() {
  const t = useTranslations("Common");
  const stop = useVisual((state) => state.stop);

  return (
    <DropdownMenuItem icon={StopIcon} onSelect={stop}>
      {t("stop")}
    </DropdownMenuItem>
  );
}

/** Stops and rewinds the scene, and takes its camera back to its first view. */
function VisualCardReset() {
  const t = useTranslations("Common");
  const reset = useVisual((state) => state.reset);

  return (
    <DropdownMenuItem icon={RotateCcwIcon} onSelect={reset}>
      {t("reset")}
    </DropdownMenuItem>
  );
}

/** Takes the scene's camera back to its first view, after the learner moved it. */
function VisualCardResetView() {
  const t = useTranslations("Common");
  const resetView = useVisual((state) => state.resetView);

  return (
    <DropdownMenuItem icon={CenterFocusIcon} onSelect={resetView}>
      {t("reset-view")}
    </DropdownMenuItem>
  );
}

/**
 * The actions every 3D scene has, in one band under it: play, then full screen
 * joined with the menu of the scene's other actions. The menu starts with stop,
 * reset, and the first view back. A scene with actions of its own, such as the
 * grid of a coordinate scene, passes them as menu items, and they follow. The
 * band holds three buttons on every card, so none leaves the card at any width
 * or text size. A static stand-in of the scene passes `inert` to the band,
 * which makes every action in it inert, so none takes focus until the scene is
 * mounted.
 */
function VisualCardSceneActions({
  children,
  inert = false,
}: {
  children?: ReactNode;
  inert?: boolean;
}) {
  return (
    <VisualCardActions data-scene-actions="" inert={inert}>
      <VisualCardPlay />
      <VisualCardMenu>
        <VisualCardStop />
        <VisualCardReset />
        <VisualCardResetView />
        {children}
      </VisualCardMenu>
    </VisualCardActions>
  );
}

export { VisualCardSceneActions };
