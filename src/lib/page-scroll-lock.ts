import { getPageScroller } from "@/lib/sticky-scroll";

/** Nested-safe page scroll lock for full-screen backdrop modals (iOS-safe). */
let lockCount = 0;
let previousOverflow = "";
let previousPosition = "";
let previousTop = "";
let previousWidth = "";
let lockedScrollY = 0;
let lockedScroller: HTMLElement | null = null;

export function lockPageScroll() {
  if (typeof document === "undefined") return () => {};

  if (lockCount === 0) lockedScroller = getPageScroller();

  if (lockCount === 0 && lockedScroller) {
    previousOverflow = lockedScroller.style.overflow;
    lockedScroller.style.overflow = "hidden";
    document.documentElement.dataset.pageLocked = "true";
  } else if (lockCount === 0) {
    lockedScrollY = window.scrollY;
    previousOverflow = document.body.style.overflow;
    previousPosition = document.body.style.position;
    previousTop = document.body.style.top;
    previousWidth = document.body.style.width;
    document.body.style.overflow = "hidden";
    document.body.style.position = "fixed";
    document.body.style.top = `-${lockedScrollY}px`;
    document.body.style.width = "100%";
    window.__beachmakerLenis?.stop();
  }
  lockCount += 1;

  return () => {
    lockCount = Math.max(0, lockCount - 1);
    if (lockCount === 0 && lockedScroller) {
      lockedScroller.style.overflow = previousOverflow;
      delete document.documentElement.dataset.pageLocked;
      lockedScroller = null;
    } else if (lockCount === 0) {
      document.body.style.overflow = previousOverflow;
      document.body.style.position = previousPosition;
      document.body.style.top = previousTop;
      document.body.style.width = previousWidth;
      window.scrollTo(0, lockedScrollY);
      window.__beachmakerLenis?.start();
    }
  };
}
