"use client";

import { useInquiry } from "@/components/InquiryProvider";
import type { Interest } from "@/lib/site";

export function InquireButton({
  children,
  interest,
  className,
}: {
  children: React.ReactNode;
  interest?: Interest;
  className?: string;
}) {
  const { openInquiry } = useInquiry();
  return (
    <button type="button" onClick={() => openInquiry(interest)} className={className}>
      {children}
    </button>
  );
}
