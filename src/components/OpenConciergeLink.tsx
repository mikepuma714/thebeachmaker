"use client";

import type { ReactNode } from "react";

/** Opens the floating Beachmaker Concierge drawer (same control as the fixed launcher). */
export function OpenConciergeLink({
  className,
  children,
}: {
  className?: string;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      className={className}
      onClick={() => {
        document.querySelector<HTMLButtonElement>("[data-concierge-open]")?.click();
      }}
    >
      {children}
    </button>
  );
}
