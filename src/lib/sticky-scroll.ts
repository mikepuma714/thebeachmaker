import { useEffect, useState } from "react";

/**
 * Phones, tablets and touch screens scroll inside the full-viewport `#page-scroll`
 * box and hold pinned scenes with CSS `position: sticky`.
 * Keep in sync with the sticky-scroll media query in globals.css.
 */
export const STICKY_SCROLL_QUERY = "(max-width: 1023px), (pointer: coarse)";

export function usesStickyScroll() {
  return window.matchMedia(STICKY_SCROLL_QUERY).matches;
}

/** The `#page-scroll` element whenever it is the active scroller. */
export function getPageScroller(): HTMLElement | null {
  return usesStickyScroll() ? document.getElementById("page-scroll") : null;
}

export function getScrollY() {
  const scroller = getPageScroller();
  return scroller ? scroller.scrollTop : window.scrollY;
}

export function getViewportHeight() {
  return getPageScroller()?.clientHeight || window.innerHeight;
}

export function scrollPageTo(top: number, behavior: ScrollBehavior = "auto") {
  (getPageScroller() ?? window).scrollTo({ top, behavior });
}

/** Listens to both possible scrollers; only the active one fires. */
export function onPageScroll(listener: () => void) {
  const scroller = document.getElementById("page-scroll");
  window.addEventListener("scroll", listener, { passive: true });
  scroller?.addEventListener("scroll", listener, { passive: true });
  return () => {
    window.removeEventListener("scroll", listener);
    scroller?.removeEventListener("scroll", listener);
  };
}

/** Publishes the exact height of `#page-scroll` as `--scroller-h`. */
export function syncScrollerHeight() {
  const scroller = document.getElementById("page-scroll");
  if (!scroller) return () => {};
  const root = document.documentElement;
  let last = 0;
  const sync = () => {
    if (!usesStickyScroll()) {
      last = 0;
      root.style.removeProperty("--scroller-h");
      return;
    }
    const height = scroller.getBoundingClientRect().height;
    if (!height || height === last) return;
    last = height;
    root.style.setProperty("--scroller-h", `${height}px`);
  };
  sync();
  const observer = new ResizeObserver(sync);
  observer.observe(scroller);
  return () => {
    observer.disconnect();
    root.style.removeProperty("--scroller-h");
  };
}

/** Browsers send scrolling keys to the document until the box has focus. */
export function forwardScrollKeys() {
  const onKey = (event: KeyboardEvent) => {
    const scroller = getPageScroller();
    if (!scroller || event.defaultPrevented || event.target !== document.body) return;
    if (getComputedStyle(scroller).overflowY === "hidden") return;
    const page = scroller.clientHeight * 0.85;
    const steps: Record<string, number> = {
      ArrowDown: 40,
      ArrowUp: -40,
      PageDown: page,
      PageUp: -page,
      " ": event.shiftKey ? -page : page,
      Home: -scroller.scrollHeight,
      End: scroller.scrollHeight,
    };
    const delta = steps[event.key];
    if (delta === undefined) return;
    event.preventDefault();
    scroller.scrollBy({ top: delta, behavior: "smooth" });
  };
  window.addEventListener("keydown", onKey);
  return () => window.removeEventListener("keydown", onKey);
}

/** Changes when the viewport crosses between sticky and desktop modes, so scenes can rebuild. */
export function useStickyScrollMode() {
  const [mode, setMode] = useState(0);
  useEffect(() => {
    const queries = [STICKY_SCROLL_QUERY, "(min-width: 1024px)"].map((q) => window.matchMedia(q));
    const bump = () => setMode((n) => n + 1);
    queries.forEach((q) => q.addEventListener("change", bump));
    return () => queries.forEach((q) => q.removeEventListener("change", bump));
  }, []);
  return mode;
}

/**
 * Reports 0–1 progress of a sticky frame through its taller track.
 * The browser compositor holds the frame in place; callers only animate its children.
 * Progress is measured from the track each frame, so content that streams in above
 * the track can't leave it out of date.
 */
export function trackStickyProgress(
  track: HTMLElement,
  frame: HTMLElement,
  onProgress: (progress: number) => void,
) {
  let raf = 0;
  let last = -1;

  const measure = () => {
    if (raf) window.cancelAnimationFrame(raf);
    raf = 0;
    const rect = track.getBoundingClientRect();
    const travel = rect.height - frame.getBoundingClientRect().height;
    const progress = travel > 0 ? Math.min(1, Math.max(0, -rect.top / travel)) : 0;
    if (progress === last) return;
    last = progress;
    onProgress(progress);
  };

  const schedule = () => {
    if (!raf) raf = window.requestAnimationFrame(measure);
  };

  const observer = new ResizeObserver(schedule);
  observer.observe(track);
  observer.observe(frame);
  const main = document.getElementById("main");
  if (main) observer.observe(main);

  // Scroll events already fire once per frame, ahead of animation callbacks.
  const unlisten = onPageScroll(measure);
  measure();

  return () => {
    unlisten();
    observer.disconnect();
    if (raf) window.cancelAnimationFrame(raf);
  };
}
