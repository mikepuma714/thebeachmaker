/** Nested-safe page scroll lock for full-screen backdrop modals (iOS-safe). */
import { getScrollY, isTouchScrollMode, PAGE_SCROLL_ID } from "@/lib/scroll-root";

let lockCount = 0;
let previousOverflow = "";
let previousPosition = "";
let previousTop = "";
let previousWidth = "";
let previousScrollerOverflow = "";
let lockedScrollY = 0;

export function lockPageScroll() {
  if (typeof document === "undefined") return () => {};

  if (lockCount === 0) {
    lockedScrollY = getScrollY();
    const touch = isTouchScrollMode();
    const scroller = document.getElementById(PAGE_SCROLL_ID);

    if (touch && scroller) {
      previousScrollerOverflow = scroller.style.overflow;
      scroller.style.overflow = "hidden";
    } else {
      previousOverflow = document.body.style.overflow;
      previousPosition = document.body.style.position;
      previousTop = document.body.style.top;
      previousWidth = document.body.style.width;
      document.body.style.overflow = "hidden";
      document.body.style.position = "fixed";
      document.body.style.top = `-${lockedScrollY}px`;
      document.body.style.width = "100%";
    }
    window.__beachmakerLenis?.stop();
  }
  lockCount += 1;

  return () => {
    lockCount = Math.max(0, lockCount - 1);
    if (lockCount === 0) {
      const touch = isTouchScrollMode();
      const scroller = document.getElementById(PAGE_SCROLL_ID);

      if (touch && scroller) {
        scroller.style.overflow = previousScrollerOverflow;
        scroller.scrollTop = lockedScrollY;
      } else {
        document.body.style.overflow = previousOverflow;
        document.body.style.position = previousPosition;
        document.body.style.top = previousTop;
        document.body.style.width = previousWidth;
        window.scrollTo(0, lockedScrollY);
      }
      window.__beachmakerLenis?.start();
    }
  };
}
