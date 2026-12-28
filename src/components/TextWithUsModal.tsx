"use client";

import { useEffect, useMemo, useState, type FormEvent } from "react";
import QRCode from "qrcode";
import { ComplianceNotice } from "@/components/ComplianceNotice";
import { buildJeffSmsHref, JEFF_PHONE_DISPLAY, TEXT_DEFAULT_NOTE } from "@/lib/site-contact";

type Props = {
  open: boolean;
  onClose: () => void;
};

type Status = "form" | "submitting" | "done" | "error";

export function TextWithUsModal({ open, onClose }: Props) {
  const [status, setStatus] = useState<Status>("form");
  const [error, setError] = useState("");
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [note, setNote] = useState(TEXT_DEFAULT_NOTE);
  const [smsHref, setSmsHref] = useState("");
  const [qrDataUrl, setQrDataUrl] = useState("");

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKey);
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = previous;
    };
  }, [open, onClose]);

  useEffect(() => {
    if (!open) {
      setStatus("form");
      setError("");
      setQrDataUrl("");
      setSmsHref("");
    }
  }, [open]);

  const fieldClass =
    "w-full border border-[#94795D]/40 bg-[#E7E0D0]/80 px-3 py-3 text-sm text-[#1D252D] outline-none focus:border-[#94795D]";

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    setError("");
    if (fullName.trim().length < 2) {
      setError("Please enter your full name.");
      return;
    }
    if (phone.replace(/\D/g, "").length < 7) {
      setError("Please enter a valid mobile phone.");
      return;
    }

    setStatus("submitting");
    const href = buildJeffSmsHref(note, fullName);
    try {
      await fetch("/api/leads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          source: "website_text",
          fullName: fullName.trim(),
          phone: phone.trim(),
          email: email.trim(),
          note: note.trim() || TEXT_DEFAULT_NOTE,
        }),
      });
    } catch {
      // Still open SMS even if logging fails
    }

    try {
      const dataUrl = await QRCode.toDataURL(href, {
        margin: 1,
        width: 220,
        color: { dark: "#1D252D", light: "#E7E0D0" },
      });
      setQrDataUrl(dataUrl);
    } catch {
      setQrDataUrl("");
    }

    setSmsHref(href);
    setStatus("done");
    // Launch Messages immediately on phones/tablets; keep desktop on the
    // confirmation + QR (sms: often cannot open a composer in desktop Chrome).
    const mobile =
      typeof navigator !== "undefined" &&
      (/Mobi|Android|iPhone|iPad|iPod/i.test(navigator.userAgent) ||
        window.matchMedia("(pointer: coarse)").matches);
    if (mobile) {
      window.setTimeout(() => {
        window.location.href = href;
      }, 50);
    }
  }

  const title = useMemo(
    () => (status === "done" ? "Message Jeff" : "Text With Us"),
    [status],
  );

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-[85] flex items-end justify-center bg-[#1D252D]/70 p-4 sm:items-center"
      role="presentation"
    >
      <button type="button" className="absolute inset-0 cursor-default" aria-label="Close" onClick={onClose} />
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="text-with-us-title"
        className="relative z-10 max-h-[92vh] w-full max-w-lg overflow-y-auto border border-[#94795D]/35 bg-[#E7E0D0] p-6 text-[#1D252D] shadow-none sm:p-8"
      >
        <div className="mb-6 flex items-start justify-between gap-4">
          <div>
            <p className="text-[11px] uppercase tracking-[0.22em] text-[#94795D]">Concierge text</p>
            <h2 id="text-with-us-title" className="mt-2 font-serif text-3xl text-[#1D252D]">
              {title}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="text-xs uppercase tracking-[0.16em] text-[#1D252D]/70"
          >
            Close
          </button>
        </div>

        {status === "done" ? (
          <div className="space-y-5" data-text-success>
            <p className="text-sm leading-6 text-[#1D252D]/85">
              Your note was logged. On mobile or Mac, Messages should open to Jeff at {JEFF_PHONE_DISPLAY}.
              Prefer scanning from desktop? Use the QR code below.
            </p>
            <a
              href={smsHref}
              className="inline-flex bg-[#94795D] px-5 py-3 text-xs uppercase tracking-[0.18em] text-[#E7E0D0]"
            >
              Open Messages: {JEFF_PHONE_DISPLAY}
            </a>
            {qrDataUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={qrDataUrl}
                alt={`QR code to text Jeff at ${JEFF_PHONE_DISPLAY}`}
                className="mt-2 h-48 w-48 border border-[#94795D]/30 bg-[#E7E0D0] p-2"
              />
            ) : null}
          </div>
        ) : (
          <form onSubmit={onSubmit} className="space-y-4" noValidate>
            <div>
              <label htmlFor="twu-name" className="mb-2 block text-[11px] uppercase tracking-[0.16em] text-[#1D252D]/70">
                Full Name
              </label>
              <input
                id="twu-name"
                className={fieldClass}
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                autoComplete="name"
                required
              />
            </div>
            <div>
              <label htmlFor="twu-phone" className="mb-2 block text-[11px] uppercase tracking-[0.16em] text-[#1D252D]/70">
                Mobile Phone
              </label>
              <input
                id="twu-phone"
                className={fieldClass}
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                autoComplete="tel"
                type="tel"
                required
              />
            </div>
            <div>
              <label htmlFor="twu-email" className="mb-2 block text-[11px] uppercase tracking-[0.16em] text-[#1D252D]/70">
                Email <span className="normal-case tracking-normal">(optional)</span>
              </label>
              <input
                id="twu-email"
                className={fieldClass}
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                autoComplete="email"
                type="email"
              />
            </div>
            <div>
              <label htmlFor="twu-note" className="mb-2 block text-[11px] uppercase tracking-[0.16em] text-[#1D252D]/70">
                Unit or Question
              </label>
              <textarea
                id="twu-note"
                className={fieldClass}
                rows={3}
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder={TEXT_DEFAULT_NOTE}
              />
            </div>
            <div className="hidden" aria-hidden="true">
              <input name="company" tabIndex={-1} autoComplete="off" />
            </div>
            {error ? (
              <p className="text-sm text-[#CD545B]" role="alert">
                {error}
              </p>
            ) : null}
            <button
              type="submit"
              disabled={status === "submitting"}
              className="inline-flex bg-[#94795D] px-5 py-3 text-xs uppercase tracking-[0.18em] text-[#E7E0D0] disabled:opacity-60"
            >
              {status === "submitting" ? "Starting…" : "Start Text with Jeff"}
            </button>
            <div className="border-t border-[#1D252D]/15 pt-4">
              <ComplianceNotice tone="form" />
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
