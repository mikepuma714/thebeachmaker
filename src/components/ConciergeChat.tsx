"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { ComplianceNotice } from "@/components/ComplianceNotice";
import { ConciergeMarkdown } from "@/components/ConciergeMarkdown";
import {
  FloorplanCard,
  InventoryUnitCard,
  ProjectionCard,
} from "@/components/ConciergeAttachments";
import { LeadOptInNotice } from "@/components/LeadOptInNotice";
import { TextWithUsModal } from "@/components/TextWithUsModal";
import type { ConciergeApiResponse, ConciergeAttachment } from "@/lib/concierge-types";
import { lockPageScroll } from "@/lib/page-scroll-lock";
import { buildTextSmsHref, TEXT_INSTANT_SMS_HREF } from "@/lib/site-contact";

type ChatMessage = {
  role: "user" | "assistant";
  content: string;
  attachments?: ConciergeAttachment[];
  showInquiryCta?: boolean;
  inquiryContext?: string;
};

const SUGGESTIONS = [
  "What king suites are available?",
  "Show me the 1 Bedroom Villa floor plan",
  "Share Davidson projections",
  "How much is unit 507?",
];

function isMobileViewport() {
  if (typeof window === "undefined") return false;
  return (
    window.matchMedia("(max-width: 767px)").matches ||
    window.matchMedia("(pointer: coarse)").matches ||
    /Mobi|Android|iPhone|iPad|iPod/i.test(navigator.userAgent)
  );
}

export function ConciergeChat() {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      role: "assistant",
      content: [
        "Welcome to the Beachmaker Concierge.",
        "",
        "Ask about ownership, amenities, Madeira Beach, floor plans, unit pricing, or Davidson projections anytime.",
        "",
        "When pricing or projections look right, **Inquire / Reserve** or **Text Mike** to move forward.",
      ].join("\n"),
    },
  ]);
  const [busy, setBusy] = useState(false);
  const [textOpen, setTextOpen] = useState(false);
  const [textNote, setTextNote] = useState<string | undefined>();
  const [inquireForIndex, setInquireForIndex] = useState<number | null>(null);
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [formError, setFormError] = useState("");
  const [formDone, setFormDone] = useState(false);
  const messagesRef = useRef<HTMLDivElement>(null);
  const latestUserRef = useRef<HTMLDivElement>(null);
  const latestAssistantRef = useRef<HTMLDivElement>(null);
  const loadingRef = useRef<HTMLDivElement>(null);
  const scrollIntentRef = useRef<"user" | "assistant" | null>(null);

  function scrollMessagesTo(el: HTMLElement | null) {
    const container = messagesRef.current;
    if (!container || !el) return;
    const top = el.offsetTop - container.offsetTop - 12;
    container.scrollTo({ top: Math.max(0, top), behavior: "smooth" });
  }

  useEffect(() => {
    if (!open || !isMobileViewport()) return;
    const unlock = lockPageScroll();
    return unlock;
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const intent = scrollIntentRef.current;
    if (!intent) return;

    let cancelled = false;
    const run = () => {
      if (cancelled) return;
      if (intent === "assistant") {
        scrollMessagesTo(latestAssistantRef.current);
      } else {
        scrollMessagesTo(latestUserRef.current || loadingRef.current);
      }
    };

    // Double rAF waits for the new message (and attachments) to layout.
    const outer = window.requestAnimationFrame(() => {
      window.requestAnimationFrame(run);
    });
    const retry =
      intent === "assistant" ? window.setTimeout(run, 80) : undefined;

    return () => {
      cancelled = true;
      window.cancelAnimationFrame(outer);
      if (retry) window.clearTimeout(retry);
    };
  }, [messages, busy, open]);

  async function ask(question: string) {
    setBusy(true);
    scrollIntentRef.current = "user";
    try {
      const response = await fetch("/api/concierge", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: question }),
      });
      const data = (await response.json()) as ConciergeApiResponse;
      scrollIntentRef.current = "assistant";
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content: data.reply || "Please try again.",
          attachments: data.attachments,
          showInquiryCta: Boolean(data.showInquiryCta),
          inquiryContext: data.inquiryContext || question,
        },
      ]);
      setInquireForIndex(null);
      setFormDone(false);
      setFormError("");
    } catch {
      scrollIntentRef.current = "assistant";
      setMessages((prev) => [
        ...prev,
        { role: "assistant", content: "The concierge is briefly unavailable. Please try again." },
      ]);
    } finally {
      setBusy(false);
    }
  }

  async function onSend(event: FormEvent) {
    event.preventDefault();
    const question = input.trim();
    if (!question || busy) return;
    setInput("");
    scrollIntentRef.current = "user";
    setMessages((prev) => [...prev, { role: "user", content: question }]);
    await ask(question);
  }

  async function sendSuggestion(question: string) {
    if (busy) return;
    scrollIntentRef.current = "user";
    setMessages((prev) => [...prev, { role: "user", content: question }]);
    await ask(question);
  }

  function onTextMike(context?: string) {
    if (isMobileViewport()) {
      window.location.href = context?.trim()
        ? buildTextSmsHref(context.trim())
        : TEXT_INSTANT_SMS_HREF;
      return;
    }
    setTextNote(context?.trim() || undefined);
    setTextOpen(true);
  }

  async function onInquireSubmit(event: FormEvent, context?: string) {
    event.preventDefault();
    setFormError("");
    if (fullName.trim().length < 2 || !email.includes("@") || phone.replace(/\D/g, "").length < 7) {
      setFormError("Please enter your name, email, and phone.");
      return;
    }
    setBusy(true);
    try {
      await fetch("/api/leads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          source: "website_concierge",
          fullName: fullName.trim(),
          email: email.trim(),
          phone: phone.trim(),
          interest: context?.split("—")[0]?.trim() || "Site Concierge",
          note: context || "Concierge Inquire / Reserve",
        }),
      });
      setFormDone(true);
      setInquireForIndex(null);
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content:
            "Thank you — your Inquire / Reserve request was sent to the Beachmaker team. Mike will follow up shortly.",
        },
      ]);
      setFullName("");
      setEmail("");
      setPhone("");
    } catch {
      setFormError("We could not send just now. Please try again or Text Mike.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="fixed bottom-[max(1rem,env(safe-area-inset-bottom))] right-3 z-[70] flex h-12 w-12 items-center justify-center rounded-full border border-[#94795D] bg-[#1D252D] text-[#E7E0D0] shadow-none md:bottom-8 md:right-8 md:h-auto md:w-auto md:rounded-none md:px-4 md:py-3 md:text-[11px] md:uppercase md:tracking-[0.18em]"
        data-concierge-open
        aria-label="Open Beachmaker Concierge"
      >
        <svg
          className="h-5 w-5 md:hidden"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.6"
          aria-hidden="true"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M7.5 18.5 4 21V6.75A2.25 2.25 0 0 1 6.25 4.5h11.5A2.25 2.25 0 0 1 20 6.75v9A2.25 2.25 0 0 1 17.75 18H8.1c-.2 0-.4.06-.57.17L7.5 18.5Z"
          />
          <path strokeLinecap="round" d="M8 9.25h8M8 12.25h5.5" />
        </svg>
        <span className="hidden md:inline">Beachmaker Concierge</span>
      </button>

      {open ? (
        <div
          className="fixed inset-x-0 bottom-0 z-[90] flex h-[min(92vh,760px)] flex-col overscroll-contain border border-[#94795D]/40 bg-[#E7E0D0] text-[#1D252D] md:inset-x-auto md:right-8 md:bottom-8 md:h-[min(84vh,720px)] md:w-[440px]"
          role="dialog"
          aria-modal="true"
          aria-label="Beachmaker Concierge"
          data-concierge-drawer
          data-lenis-prevent
          data-lenis-prevent-wheel
          data-lenis-prevent-touch
        >
          <div className="flex items-center justify-between border-b border-[#1D252D]/15 bg-[#1D252D] px-4 py-3 text-[#E7E0D0]">
            <div>
              <p className="text-[10px] uppercase tracking-[0.2em] text-[#94795D]">Site Concierge</p>
              <p className="font-serif text-lg">Beachmaker Concierge</p>
            </div>
            <button
              type="button"
              className="text-[11px] uppercase tracking-[0.16em] text-[#E7E0D0]/80"
              onClick={() => setOpen(false)}
            >
              Close
            </button>
          </div>

          <div
            ref={messagesRef}
            className="flex-1 space-y-3 overflow-y-auto overscroll-contain px-4 py-4"
            data-concierge-messages
            data-lenis-prevent
            data-lenis-prevent-wheel
            data-lenis-prevent-touch
          >
            {messages.map((message, index) => {
              const isLatestUser =
                message.role === "user" &&
                index === messages.findLastIndex((item) => item.role === "user");
              const isLatestAssistant =
                message.role === "assistant" &&
                index === messages.findLastIndex((item) => item.role === "assistant");

              return (
              <div
                key={`${message.role}-${index}`}
                className="space-y-2"
                ref={
                  isLatestAssistant
                    ? latestAssistantRef
                    : isLatestUser
                      ? latestUserRef
                      : undefined
                }
                data-concierge-turn={
                  isLatestAssistant ? "latest-assistant" : isLatestUser ? "latest-user" : undefined
                }
              >
                <div
                  className={`max-w-[95%] px-3 py-2.5 ${
                    message.role === "user"
                      ? "ml-auto bg-[#1D252D] text-[#E7E0D0]"
                      : "bg-white/55 text-[#1D252D]"
                  }`}
                  data-concierge-msg={message.role}
                >
                  {message.role === "assistant" ? (
                    <ConciergeMarkdown content={message.content} />
                  ) : (
                    <p className="text-sm leading-6">{message.content}</p>
                  )}
                </div>

                {message.attachments?.length ? (
                  <div className="max-w-[95%] space-y-2.5" data-concierge-attachments>
                    {message.attachments.map((attachment) => {
                      if (attachment.kind === "floorplan") {
                        return <FloorplanCard key={attachment.id} plan={attachment} />;
                      }
                      if (attachment.kind === "inventory-unit") {
                        return (
                          <InventoryUnitCard
                            key={attachment.id}
                            unit={attachment}
                            onViewDetails={(prompt) => {
                              if (busy) return;
                              scrollIntentRef.current = "user";
                              setMessages((prev) => [...prev, { role: "user", content: prompt }]);
                              void ask(prompt);
                            }}
                          />
                        );
                      }
                      return <ProjectionCard key={attachment.id} doc={attachment} />;
                    })}
                  </div>
                ) : null}

                {message.role === "assistant" && message.showInquiryCta ? (
                  <div
                    className="max-w-[95%] space-y-2 border border-[#94795D]/40 bg-white/55 p-3"
                    data-concierge-cta
                  >
                    <p className="text-[10px] uppercase tracking-[0.16em] text-[#94795D]">
                      Ready to move forward?
                    </p>
                    <div className="flex flex-wrap gap-2">
                      <button
                        type="button"
                        data-concierge-inquire
                        onClick={() => {
                          setInquireForIndex(index);
                          setFormDone(false);
                          setFormError("");
                        }}
                        className="bg-[#1D252D] px-3 py-2 text-[10px] uppercase tracking-[0.14em] text-[#E7E0D0]"
                      >
                        Inquire / Reserve
                      </button>
                      <button
                        type="button"
                        data-concierge-text-mike
                        onClick={() => onTextMike(message.inquiryContext)}
                        className="border border-[#94795D] bg-[#94795D]/15 px-3 py-2 text-[10px] uppercase tracking-[0.14em] text-[#1D252D]"
                      >
                        Text Mike
                      </button>
                    </div>

                    {inquireForIndex === index ? (
                      <form
                        onSubmit={(event) => onInquireSubmit(event, message.inquiryContext)}
                        className="space-y-2 border-t border-[#1D252D]/10 pt-3"
                        data-concierge-inquire-form
                      >
                        <p className="text-[11px] text-[#1D252D]/75">
                          Optional — only if you’d like the team to follow up on{" "}
                          <span className="font-medium text-[#1D252D]">
                            {message.inquiryContext || "this residence"}
                          </span>
                          .
                        </p>
                        <input
                          className="w-full border border-[#1D252D]/20 bg-transparent px-3 py-2 text-sm"
                          placeholder="Full Name"
                          value={fullName}
                          onChange={(e) => setFullName(e.target.value)}
                        />
                        <input
                          className="w-full border border-[#1D252D]/20 bg-transparent px-3 py-2 text-sm"
                          placeholder="Email"
                          type="email"
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                        />
                        <input
                          className="w-full border border-[#1D252D]/20 bg-transparent px-3 py-2 text-sm"
                          placeholder="Phone"
                          type="tel"
                          value={phone}
                          onChange={(e) => setPhone(e.target.value)}
                        />
                        {formError ? <p className="text-xs text-[#CD545B]">{formError}</p> : null}
                        <button
                          type="submit"
                          disabled={busy}
                          className="bg-[#94795D] px-4 py-2 text-[11px] uppercase tracking-[0.16em] text-[#E7E0D0] disabled:opacity-60"
                        >
                          Send to Beachmaker team
                        </button>
                        <LeadOptInNotice className="text-[#1D252D]/70" />
                      </form>
                    ) : null}
                  </div>
                ) : null}
              </div>
              );
            })}

            {busy ? (
              <div
                ref={loadingRef}
                className="max-w-[95%] bg-white/55 px-3 py-2.5 text-[12px] uppercase tracking-[0.14em] text-[#94795D]"
                data-concierge-loading
              >
                Concierge is preparing a reply…
              </div>
            ) : null}

            {formDone ? (
              <p className="text-xs uppercase tracking-[0.14em] text-[#94795D]" data-concierge-inquire-done>
                Inquire received
              </p>
            ) : null}
          </div>

          <div className="border-t border-[#1D252D]/10 px-3 pt-2">
            <div className="flex gap-1.5 overflow-x-auto pb-2">
              {SUGGESTIONS.map((suggestion) => (
                <button
                  key={suggestion}
                  type="button"
                  disabled={busy}
                  onClick={() => sendSuggestion(suggestion)}
                  className="shrink-0 border border-[#94795D]/45 bg-white/40 px-2.5 py-1.5 text-[10px] uppercase tracking-[0.1em] text-[#1D252D] disabled:opacity-50"
                  data-concierge-chip
                >
                  {suggestion}
                </button>
              ))}
            </div>
          </div>

          <form onSubmit={onSend} className="border-t border-[#1D252D]/15 p-3">
            <div className="flex gap-2">
              <input
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Ask about ownership, unit 507, Davidson…"
                className="min-w-0 flex-1 border border-[#1D252D]/20 bg-white/50 px-3 py-2 text-sm outline-none focus:border-[#94795D]"
                data-concierge-input
              />
              <button
                type="submit"
                disabled={busy}
                className="bg-[#1D252D] px-4 py-2 text-[11px] uppercase tracking-[0.16em] text-[#E7E0D0] disabled:opacity-60"
              >
                Send
              </button>
            </div>
            <div
              className="mt-3 max-h-24 overflow-y-auto overscroll-contain opacity-80"
              data-lenis-prevent
              data-lenis-prevent-wheel
              data-lenis-prevent-touch
            >
              <ComplianceNotice tone="form" />
            </div>
          </form>
        </div>
      ) : null}

      <TextWithUsModal
        open={textOpen}
        note={textNote}
        onClose={() => {
          setTextOpen(false);
          setTextNote(undefined);
        }}
      />
    </>
  );
}
