"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { ComplianceNotice } from "@/components/ComplianceNotice";

type ChatMessage = { role: "user" | "assistant"; content: string };

type ConciergeResponse = {
  ok?: boolean;
  reply?: string;
  requiresLeadUnlock?: boolean;
  error?: string;
};

export function ConciergeChat() {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      role: "assistant",
      content:
        "Welcome to the Beachmaker Concierge. Ask about fee-simple ownership, amenities, Madeira Beach, or unlock current pricing and Davidson projections with your contact details.",
    },
  ]);
  const [unlocked, setUnlocked] = useState(false);
  const [pendingQuestion, setPendingQuestion] = useState<string | null>(null);
  const [showUnlock, setShowUnlock] = useState(false);
  const [busy, setBusy] = useState(false);
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [unlockError, setUnlockError] = useState("");
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, showUnlock, open]);

  async function ask(question: string, nextUnlocked = unlocked) {
    setBusy(true);
    try {
      const response = await fetch("/api/concierge", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: question, unlocked: nextUnlocked }),
      });
      const data = (await response.json()) as ConciergeResponse;
      if (data.requiresLeadUnlock) {
        setPendingQuestion(question);
        setShowUnlock(true);
        setMessages((prev) => [
          ...prev,
          {
            role: "assistant",
            content:
              data.reply ||
              "I can share current unit pricing, reservation deposit math, and Davidson Hospitality Group's third-party projections right here once you share your name, email, and phone below.",
          },
        ]);
        return;
      }
      setMessages((prev) => [...prev, { role: "assistant", content: data.reply || "Please try again." }]);
    } catch {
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
    setMessages((prev) => [...prev, { role: "user", content: question }]);
    await ask(question);
  }

  async function onUnlock(event: FormEvent) {
    event.preventDefault();
    setUnlockError("");
    if (fullName.trim().length < 2 || !email.includes("@") || phone.replace(/\D/g, "").length < 7) {
      setUnlockError("Please enter your name, email, and phone.");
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
          note: pendingQuestion || "Concierge unlock",
        }),
      });
      setUnlocked(true);
      setShowUnlock(false);
      const question = pendingQuestion;
      setPendingQuestion(null);
      if (question) {
        setMessages((prev) => [
          ...prev,
          { role: "assistant", content: "Thank you — pricing and projections are unlocked for this session." },
        ]);
        await ask(question, true);
      }
    } catch {
      setUnlockError("We could not unlock just now. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="fixed bottom-5 right-5 z-[70] border border-[#94795D] bg-[#1D252D] px-4 py-3 text-[11px] uppercase tracking-[0.18em] text-[#E7E0D0] shadow-none md:bottom-8 md:right-8"
        data-concierge-open
      >
        Beachmaker Concierge
      </button>

      {open ? (
        <div
          className="fixed inset-x-0 bottom-0 z-[90] flex h-[min(92vh,720px)] flex-col border border-[#94795D]/40 bg-[#E7E0D0] text-[#1D252D] md:inset-x-auto md:right-8 md:bottom-8 md:h-[min(80vh,680px)] md:w-[420px]"
          role="dialog"
          aria-modal="true"
          aria-label="Beachmaker Concierge"
          data-concierge-drawer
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

          <div className="flex-1 space-y-3 overflow-y-auto px-4 py-4">
            {messages.map((message, index) => (
              <div
                key={`${message.role}-${index}`}
                className={`max-w-[92%] whitespace-pre-wrap px-3 py-2 text-sm leading-6 ${
                  message.role === "user"
                    ? "ml-auto bg-[#1D252D] text-[#E7E0D0]"
                    : "bg-white/55 text-[#1D252D]"
                }`}
                data-concierge-msg={message.role}
              >
                {message.content}
              </div>
            ))}

            {showUnlock ? (
              <form onSubmit={onUnlock} className="space-y-3 border border-[#94795D]/40 bg-white/70 p-3" data-concierge-unlock>
                <p className="text-[11px] uppercase tracking-[0.16em] text-[#94795D]">Unlock pricing</p>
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
                {unlockError ? <p className="text-xs text-[#CD545B]">{unlockError}</p> : null}
                <button
                  type="submit"
                  disabled={busy}
                  className="bg-[#94795D] px-4 py-2 text-[11px] uppercase tracking-[0.16em] text-[#E7E0D0] disabled:opacity-60"
                >
                  Unlock & answer
                </button>
              </form>
            ) : null}
            <div ref={endRef} />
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
            <div className="mt-3 max-h-24 overflow-y-auto opacity-80">
              <ComplianceNotice tone="form" />
            </div>
          </form>
        </div>
      ) : null}
    </>
  );
}
