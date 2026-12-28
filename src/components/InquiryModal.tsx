"use client";

import { useEffect } from "react";
import { InquiryForm } from "@/components/InquiryForm";
import { useInquiry } from "@/components/InquiryProvider";
import { lockPageScroll } from "@/lib/page-scroll-lock";

export function InquiryModal() {
  const { open, interest, closeInquiry } = useInquiry();

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") closeInquiry();
    };
    document.addEventListener("keydown", onKey);
    const unlock = lockPageScroll();
    return () => {
      document.removeEventListener("keydown", onKey);
      unlock();
    };
  }, [open, closeInquiry]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-[80] flex items-end justify-center overscroll-contain bg-bathysmal/55 p-4 sm:items-center"
      role="presentation"
      data-lenis-prevent
      data-lenis-prevent-wheel
      data-lenis-prevent-touch
    >
      <button
        type="button"
        className="absolute inset-0 cursor-default"
        aria-label="Close inquiry form"
        onClick={closeInquiry}
      />
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="inquiry-title"
        className="relative z-10 max-h-[90vh] w-full max-w-xl overflow-y-auto overscroll-contain bg-linen p-6 shadow-none sm:p-8"
        data-lenis-prevent
        data-lenis-prevent-wheel
        data-lenis-prevent-touch
      >
        <div className="mb-6 flex items-start justify-between gap-4">
          <div>
            <p className="text-xs uppercase tracking-[0.2em] text-goldsands">Inquire</p>
            <h2 id="inquiry-title" className="mt-2 font-serif text-3xl text-bathysmal">
              Founders Club registration
            </h2>
          </div>
          <button
            type="button"
            onClick={closeInquiry}
            className="text-xs uppercase tracking-[0.16em] text-bathysmal/70"
          >
            Close
          </button>
        </div>
        <InquiryForm defaultInterest={interest} compact />
      </div>
    </div>
  );
}
