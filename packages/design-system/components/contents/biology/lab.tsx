import { createBiologyItemStore } from "@repo/design-system/components/contents/biology/context";
import {
  BIOLOGY_DEFAULT_ITEM_INDEX,
  BIOLOGY_DEFAULT_VIEW,
  getBiologySceneColors,
  isBiologyItemIndex,
} from "@repo/design-system/components/contents/biology/data";
import { biologyReadings } from "@repo/design-system/components/contents/biology/readings";
import { SceneSpinner } from "@repo/design-system/components/three/placeholder";
import { threeSceneFrameVariants } from "@repo/design-system/components/three/scene";
import type { Place } from "@repo/design-system/components/three/stage/place";
import {
  ToggleGroup,
  ToggleGroupItem,
} from "@repo/design-system/components/ui/toggle-group";
import {
  VisualCard,
  VisualCardBody,
  VisualCardFacts,
  VisualCardFooter,
  VisualCardHeader,
  VisualCardToolbar,
} from "@repo/design-system/components/visual/card";
import { VisualFact } from "@repo/design-system/components/visual/fact";
import { VisualCardSceneActions } from "@repo/design-system/components/visual/scene";
import type { NarrowCameraPose } from "@repo/design-system/lib/geometry/camera";
import { lazy } from "@repo/design-system/lib/lazy";
import { useTheme } from "@repo/design-system/providers/theme";
import { Array as Arr } from "effect";
import type { ComponentType, ReactNode } from "react";
import { Suspense, useMemo, useState } from "react";
import { useTranslations } from "use-intl";
import { useStore } from "zustand";

/** The stage loads once the lab asks for it, and its frame holds the place meanwhile. */
const BiologyStage = lazy(() =>
  import("@repo/design-system/components/contents/biology/stage").then(
    (module) => ({ default: module.BiologyStage })
  )
);

export interface BiologyLabCalloutProps {
  id: string;
  label: ReactNode;
}

export interface BiologyLabItemProps {
  callouts?: readonly BiologyLabCalloutProps[];
  caption?: ReactNode;
  focus?: ReactNode;
  tab: string;
  takeaway?: ReactNode;
}

export interface BiologyLabProps<
  Item extends BiologyLabItemProps = BiologyLabItemProps,
> {
  /** The item the lab opens on. It starts at the first item when none is given. */
  defaultItemIndex?: number | undefined;
  description?: NonNullable<ReactNode>;
  labels: {
    chooseMode: string;
    focusLabel?: string;
    items: readonly [Item, ...Item[]];
    takeawayLabel?: string;
    viewLabel: string;
  };
  /**
   * Whether the three-dimensional scene is mounted. A lab that is not live keeps
   * its whole card in place, with an empty frame where the scene goes.
   */
  live?: boolean;
  /** Reports each item the reader picks, so a window can keep it while this lab is unmounted. */
  onItemIndexChange?: (index: number) => void;
  title?: NonNullable<ReactNode>;
}

/** The props of a lab scene: the item the reader picked. Colors and the selection come from the lab. */
export interface BiologySceneProps<
  Item extends BiologyLabItemProps = BiologyLabItemProps,
> {
  item: Item;
}

/**
 * Renders the shared card, controls, and camera frame for one biology 3D lab.
 * The stage provides the lab's colors and item store to the scene it draws.
 */
export function BiologyLabFrame<Item extends BiologyLabItemProps>({
  defaultItemIndex = BIOLOGY_DEFAULT_ITEM_INDEX,
  description,
  framing,
  labels,
  live = true,
  onItemIndexChange,
  scene: Scene,
  setting = "studio",
  title,
  view = BIOLOGY_DEFAULT_VIEW,
}: BiologyLabProps<Item> & {
  /** `content` fits the camera to the scene's subjects instead of the authored pose. */
  framing?: "content";
  scene: ComponentType<BiologySceneProps<Item>>;
  /** The place the lab's subject belongs in. */
  setting?: Place;
  view?: NarrowCameraPose;
}) {
  const resolvedTheme = useTheme((state) => state.resolvedTheme);
  const [store] = useState(() => createBiologyItemStore(defaultItemIndex));
  const colors = useMemo(
    () => getBiologySceneColors(resolvedTheme),
    [resolvedTheme]
  );
  const selectedIndex = useStore(store, (state) => state.selectedIndex);
  const selectItem = useStore(store, (state) => state.selectItem);
  const t = useTranslations("Common");
  const selectedItem = labels.items[selectedIndex];
  const hasMultipleItems = labels.items.length > 1;
  const readings = biologyReadings(selectedItem, labels);
  const hasWords = selectedItem.caption !== undefined || readings.length > 0;

  /**
   * Keeps one tab active when ToggleGroup emits an empty value.
   */
  function handleItemChange(value: string) {
    if (!value) {
      return;
    }

    if (!isBiologyItemIndex(value, labels.items.length)) {
      return;
    }

    const index = Number(value);
    selectItem(index);
    onItemIndexChange?.(index);
  }

  return (
    <VisualCard>
      <VisualCardHeader description={description} title={title} />

      {hasMultipleItems && (
        <VisualCardToolbar>
          <ToggleGroup
            aria-label={labels.chooseMode}
            gridColumns="auto"
            onValueChange={handleItemChange}
            type="single"
            value={String(selectedIndex)}
            variant="outline"
          >
            {Arr.map(labels.items, (item, index) => (
              <ToggleGroupItem key={item.tab} value={String(index)}>
                {item.tab}
              </ToggleGroupItem>
            ))}
          </ToggleGroup>
        </VisualCardToolbar>
      )}

      <VisualCardBody
        aria-label={labels.viewLabel}
        className={threeSceneFrameVariants()}
        render={<section />}
      >
        {live ? (
          <Suspense fallback={<SceneSpinner />}>
            <BiologyStage
              colors={colors}
              framing={framing}
              setting={setting}
              store={store}
              view={view}
            >
              <Scene item={selectedItem} />
            </BiologyStage>
          </Suspense>
        ) : null}
      </VisualCardBody>

      <VisualCardSceneActions />

      {/* An item that authors no words still names the view it shows, so the footer is never empty. */}
      <VisualCardFooter>
        <VisualCardFacts>
          {hasWords ? null : (
            <VisualFact label={t("view")} value={selectedItem.tab} />
          )}
          {selectedItem.caption === undefined ? null : (
            <VisualFact label={t("note")} value={selectedItem.caption} />
          )}
          {Arr.map(readings, (reading) => (
            <VisualFact
              key={reading.key}
              label={reading.label}
              value={reading.value}
            />
          ))}
        </VisualCardFacts>
      </VisualCardFooter>
    </VisualCard>
  );
}
