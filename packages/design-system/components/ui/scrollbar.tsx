import {
  scrollThumbVariants,
  scrollTrackVariants,
} from "@repo/design-system/lib/scrollbar";
import { cn } from "cn";
import { Option, Schema } from "effect";

/** How long the bar stays shown after the page last moved, in milliseconds, as the ScrollArea bar does. */
const SHOWN_AFTER_SCROLL = 1000;

/** The shortest thumb, in pixels, so a long page keeps a thumb a pointer can take. */
const SHORTEST_THUMB = 32;

/** A drag of the thumb: the pointer that holds it, the page's scroll and the pointer's height when it began. */
const ThumbDrag = Schema.Struct({
  pointer: Schema.Finite,
  scroll: Schema.Finite,
  start: Schema.Finite,
});

/**
 * Wires the page's bar to the window: it places the thumb as the page scrolls or changes height, shows the bar
 * while the page moves, and lets the thumb drag the page and the track jump it. The page keeps its own scrolling,
 * by wheel, keys, find and anchors; only its native bar is hidden. The bar writes the DOM directly, so it renders
 * nothing: the page's and the window's heights are read only when either changes, and a scroll reads its offset
 * once in the next frame and moves the thumb. A change of height is read in that frame too, never inside the
 * resize observer's callback: there the read forces a layout, which in WebKit sizes the sections that
 * `content-visibility` skipped, so the body changes height while its own change is being delivered and the
 * browser reports a ResizeObserver loop. The returned function unwires it.
 */
function wirePageScrollbar(track: HTMLDivElement) {
  const thumb = track.firstElementChild;
  if (!(thumb instanceof HTMLElement)) {
    return () => undefined;
  }
  const root = document.documentElement;
  let frame = 0;
  let hide = 0;
  let stale = true;
  let drag = Option.none<typeof ThumbDrag.Type>();
  let size = { length: 0, room: 0, travel: 0 };

  /** Reads the page's travel, the thumb's length and how far the thumb may move, after either height changed. */
  const measure = () => {
    const view = root.clientHeight;
    const height = root.scrollHeight;
    const length = Math.max((view * view) / height, SHORTEST_THUMB);
    size = { length, room: view - length, travel: height - view };
    track.hidden = size.travel <= 0;
    thumb.style.height = `${length}px`;
  };

  const place = () => {
    frame = 0;
    if (stale) {
      stale = false;
      measure();
    }
    const offset =
      size.travel > 0 ? (root.scrollTop / size.travel) * size.room : 0;
    thumb.style.transform = `translateY(${offset}px)`;
  };

  /** Moves the thumb once in the next frame, however many scroll events the frame holds. */
  const schedule = () => {
    if (frame === 0) {
      frame = window.requestAnimationFrame(place);
    }
  };

  /** Reads the heights again in the next frame, with the thumb's place. */
  const resized = () => {
    stale = true;
    schedule();
  };

  const onScroll = () => {
    schedule();
    if (track.dataset.scrolling === undefined) {
      track.dataset.scrolling = "";
    }
    window.clearTimeout(hide);
    hide = window.setTimeout(() => {
      delete track.dataset.scrolling;
    }, SHOWN_AFTER_SCROLL);
  };

  const onThumbDown = (event: PointerEvent) => {
    event.preventDefault();
    event.stopPropagation();
    thumb.setPointerCapture(event.pointerId);
    drag = Option.some({
      pointer: event.pointerId,
      scroll: root.scrollTop,
      start: event.clientY,
    });
  };

  const onThumbMove = (event: PointerEvent) =>
    drag.pipe(
      Option.filter((held) => held.pointer === event.pointerId),
      Option.match({
        onNone: () => undefined,
        onSome: (held) => {
          window.scrollTo({
            behavior: "instant",
            top:
              held.scroll +
              ((event.clientY - held.start) * size.travel) / size.room,
          });
        },
      })
    );

  const onThumbUp = () => {
    drag = Option.none();
  };

  /** A press on the track brings the thumb's middle under the pointer. */
  const onTrackDown = (event: PointerEvent) => {
    const offset =
      event.clientY - track.getBoundingClientRect().top - size.length / 2;
    window.scrollTo({
      top: (Math.min(Math.max(offset, 0), size.room) / size.room) * size.travel,
    });
  };

  const resize = new ResizeObserver(resized);
  resize.observe(root);
  resize.observe(document.body);
  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", resized, { passive: true });
  thumb.addEventListener("pointerdown", onThumbDown);
  thumb.addEventListener("pointermove", onThumbMove);
  thumb.addEventListener("pointerup", onThumbUp);
  thumb.addEventListener("pointercancel", onThumbUp);
  track.addEventListener("pointerdown", onTrackDown);
  resized();

  return () => {
    resize.disconnect();
    window.cancelAnimationFrame(frame);
    window.clearTimeout(hide);
    window.removeEventListener("scroll", onScroll);
    window.removeEventListener("resize", resized);
    thumb.removeEventListener("pointerdown", onThumbDown);
    thumb.removeEventListener("pointermove", onThumbMove);
    thumb.removeEventListener("pointerup", onThumbUp);
    thumb.removeEventListener("pointercancel", onThumbUp);
    track.removeEventListener("pointerdown", onTrackDown);
  };
}

/**
 * The page's own scrollbar. Native bars take no room (globals.css), so the page draws the overlay bar that the
 * design system's ScrollArea draws for every other scroller (`lib/scrollbar.ts`), at the window's inline end: it
 * shows on hover and while the page moves, and shows without a fade where motion is reduced. It is decorative to assistive
 * technology and takes no focus; the page scrolls by its own means. A touch screen keeps its own overlay bar, so
 * the page draws none there. Overlays such as sidebars and dialogs stand above it.
 */
export function PageScrollbar() {
  return (
    <div
      aria-hidden="true"
      className={cn(
        scrollTrackVariants({ orientation: "vertical" }),
        "fixed inset-e-0 top-0 z-10 h-svh pointer-coarse:hidden"
      )}
      data-slot="page-scrollbar"
      hidden
      ref={wirePageScrollbar}
    >
      <div className={scrollThumbVariants({ orientation: "vertical" })} />
    </div>
  );
}
