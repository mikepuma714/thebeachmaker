/** Nested-safe page scroll lock for full-screen backdrop modals. */
let lockCount = 0;
let previousOverflow = "";

export function lockPageScroll() {
  if (typeof document === "undefined") return () => {};

  if (lockCount === 0) {
    previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.__beachmakerLenis?.stop();
  }
  lockCount += 1;

  return () => {
    lockCount = Math.max(0, lockCount - 1);
    if (lockCount === 0) {
      document.body.style.overflow = previousOverflow;
      window.__beachmakerLenis?.start();
    }
  };
}
