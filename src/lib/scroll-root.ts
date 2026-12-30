/**
 * La Vida–style scroll root helpers.
 * On coarse/touch we scroll a fixed-height `#page-scroll` container so GSAP can
 * pin with pinType:"fixed" without fighting iOS Safari's compositor / URL bar.
 */

export const PAGE_SCROLL_ID = "page-scroll";

export function getPageScroller(): HTMLElement | Window {
  if (typeof document === "undefined") return window;
  return document.getElementById(PAGE_SCROLL_ID) ?? window;
}

export function getScrollY(): number {
  const scroller = getPageScroller();
  if (scroller === window) return window.scrollY;
  return (scroller as HTMLElement).scrollTop;
}

export function isTouchScrollMode(): boolean {
  if (typeof document === "undefined") return false;
  return document.documentElement.classList.contains("is-touch-scroll");
}

export function scrollToY(y: number, behavior: ScrollBehavior = "auto") {
  const scroller = getPageScroller();
  if (scroller === window) {
    window.scrollTo({ top: y, behavior });
    return;
  }
  (scroller as HTMLElement).scrollTo({ top: y, behavior });
}

/**
 * Vars every ScrollTrigger pin/scrub should spread so touch pins use #page-scroll
 * (never window) — matches La Vida defaults({ scroller, pinType:"fixed" }).
 */
export function touchScrollTriggerVars(): {
  scroller?: HTMLElement;
  pinType?: "fixed";
} {
  if (typeof document === "undefined" || typeof window === "undefined") return {};
  const coarse =
    window.matchMedia("(pointer: coarse)").matches ||
    window.matchMedia("(hover: none) and (pointer: coarse)").matches ||
    ("ontouchstart" in window && !window.matchMedia("(min-width: 1024px)").matches);
  if (!coarse) return {};
  const scroller = document.getElementById(PAGE_SCROLL_ID);
  if (!scroller) return {};
  return { scroller, pinType: "fixed" };
}
