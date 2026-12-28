"use client";

import { useEffect, useState } from "react";
import QRCode from "qrcode";
import { lockPageScroll } from "@/lib/page-scroll-lock";
import {
  buildTextSmsHref,
  TEXT_CONTACT_NAME,
  TEXT_INSTANT_SMS_HREF,
  TEXT_PHONE_DISPLAY,
  TEXT_PHONE_E164,
} from "@/lib/site-contact";

type Props = {
  open: boolean;
  onClose: () => void;
  /** Optional unit/question context (e.g. from Concierge pricing reply). */
  note?: string;
};

export function TextWithUsModal({ open, onClose, note }: Props) {
  const [qrDataUrl, setQrDataUrl] = useState("");
  const [copied, setCopied] = useState(false);
  const smsHref = note?.trim() ? buildTextSmsHref(note.trim()) : TEXT_INSTANT_SMS_HREF;

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKey);
    const unlock = lockPageScroll();
    return () => {
      document.removeEventListener("keydown", onKey);
      unlock();
    };
  }, [open, onClose]);

  useEffect(() => {
    if (!open) {
      setQrDataUrl("");
      setCopied(false);
      return;
    }
    let cancelled = false;
    QRCode.toDataURL(smsHref, {
      margin: 1,
      width: 260,
      color: { dark: "#1D252D", light: "#E7E0D0" },
    })
      .then((url) => {
        if (!cancelled) setQrDataUrl(url);
      })
      .catch(() => {
        if (!cancelled) setQrDataUrl("");
      });
    return () => {
      cancelled = true;
    };
  }, [open, smsHref]);

  async function copyPhone() {
    try {
      await navigator.clipboard.writeText(TEXT_PHONE_DISPLAY);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  }

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-[85] flex items-end justify-center overscroll-contain bg-[#1D252D]/70 p-4 sm:items-center"
      role="presentation"
      data-lenis-prevent
      data-lenis-prevent-wheel
      data-lenis-prevent-touch
    >
      <button type="button" className="absolute inset-0 cursor-default" aria-label="Close" onClick={onClose} />
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="text-with-us-title"
        data-text-qr-modal
        data-lenis-prevent
        data-lenis-prevent-wheel
        data-lenis-prevent-touch
        className="relative z-10 max-h-[92vh] w-full max-w-sm overflow-y-auto overscroll-contain border border-[#94795D]/35 bg-[#E7E0D0] p-6 text-[#1D252D] sm:p-7"
      >
        <div className="mb-5 flex items-start justify-between gap-3">
          <div>
            <p className="text-[10px] uppercase tracking-[0.22em] text-[#94795D]">Scan to text</p>
            <h2 id="text-with-us-title" className="mt-1.5 font-serif text-2xl text-[#1D252D] sm:text-[1.75rem]">
              Text {TEXT_CONTACT_NAME}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="text-[11px] uppercase tracking-[0.16em] text-[#1D252D]/70"
          >
            Close
          </button>
        </div>

        <p className="text-sm leading-5 text-[#1D252D]/85">
          Scan with your phone camera to start a text at {TEXT_PHONE_DISPLAY}.
        </p>

        <div className="mt-5 flex justify-center">
          {qrDataUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={qrDataUrl}
              alt={`QR code to text ${TEXT_CONTACT_NAME} at ${TEXT_PHONE_DISPLAY}`}
              data-text-qr
              className="h-56 w-56 border border-[#94795D]/35 bg-[#E7E0D0] p-3"
            />
          ) : (
            <div className="flex h-56 w-56 items-center justify-center border border-[#94795D]/30 text-xs uppercase tracking-[0.14em] text-[#1D252D]/50">
              Preparing QR…
            </div>
          )}
        </div>

        <div className="mt-5 space-y-2">
          <a
            href={smsHref}
            data-text-open-messages
            className="flex w-full items-center justify-center bg-[#1D252D] px-4 py-3 text-center text-[11px] uppercase tracking-[0.16em] text-[#E7E0D0]"
          >
            Open Messages on this device
          </a>
          <button
            type="button"
            onClick={copyPhone}
            data-text-copy-phone
            className="flex w-full items-center justify-center border border-[#94795D] px-4 py-3 text-[11px] uppercase tracking-[0.16em] text-[#1D252D]"
          >
            {copied ? "Copied" : `Copy ${TEXT_PHONE_DISPLAY}`}
          </button>
        </div>

        <p className="mt-4 text-center text-[11px] tracking-[0.04em] text-[#1D252D]/55">
          Direct line · {TEXT_PHONE_E164}
        </p>
      </div>
    </div>
  );
}
