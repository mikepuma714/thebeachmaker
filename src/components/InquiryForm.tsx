"use client";

import { useId, useState, type FormEvent } from "react";
import { ComplianceNotice } from "@/components/ComplianceNotice";
import { LeadOptInNotice } from "@/components/LeadOptInNotice";
import { INTERESTS, type Interest } from "@/lib/site";

type Status = "idle" | "submitting" | "success" | "error";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function InquiryForm({
  defaultInterest = "Resort Residence",
  compact = false,
}: {
  defaultInterest?: Interest;
  compact?: boolean;
}) {
  const formId = useId();
  const [status, setStatus] = useState<Status>("idle");
  const [message, setMessage] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    const payload = {
      name: String(data.get("name") ?? "").trim(),
      email: String(data.get("email") ?? "").trim(),
      phone: String(data.get("phone") ?? "").trim(),
      interest: String(data.get("interest") ?? ""),
      message: String(data.get("message") ?? "").trim(),
      company: String(data.get("company") ?? "").trim(),
    };

    const nextErrors: Record<string, string> = {};
    if (payload.name.length < 2) nextErrors.name = "Please enter your name.";
    if (!EMAIL_PATTERN.test(payload.email)) nextErrors.email = "Please enter a valid email.";
    if (payload.phone && payload.phone.replace(/\D/g, "").length < 7) {
      nextErrors.phone = "Please enter a valid phone number.";
    }
    if (!INTERESTS.includes(payload.interest as Interest)) {
      nextErrors.interest = "Please choose a residence interest.";
    }
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) {
      setStatus("error");
      setMessage("Please correct the highlighted fields.");
      return;
    }

    setStatus("submitting");
    setMessage("");
    try {
      const response = await fetch("/api/leads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          source: "website_form",
          fullName: payload.name,
          email: payload.email,
          phone: payload.phone,
          interest: payload.interest,
          note: payload.message || payload.interest,
          company: payload.company,
        }),
      });
      const result = (await response.json()) as { ok?: boolean; error?: string; message?: string };
      if (!response.ok || !result.ok) {
        setStatus("error");
        setMessage(result.error || "We could not send your inquiry. Please try again.");
        return;
      }
      setStatus("success");
      setMessage(result.message || "Thank you. Your inquiry was submitted.");
      form.reset();
    } catch {
      setStatus("error");
      setMessage("We could not send your inquiry. Please try again.");
    }
  }

  if (status === "success") {
    return (
      <div className="border border-bathysmal/15 bg-linen px-6 py-8" role="status">
        <p className="font-serif text-2xl text-bathysmal">Inquiry submitted</p>
        <p className="mt-3 text-sm leading-6 text-bathysmal/80">{message}</p>
        <button
          type="button"
          className="mt-6 text-xs uppercase tracking-[0.18em] text-goldsands"
          onClick={() => {
            setStatus("idle");
            setMessage("");
          }}
        >
          Send another inquiry
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} className="space-y-4" noValidate>
      <div className={compact ? "grid gap-4" : "grid gap-4 md:grid-cols-2"}>
        <Field id={`${formId}-name`} label="Name" name="name" autoComplete="name" error={errors.name} />
        <Field
          id={`${formId}-email`}
          label="Email"
          name="email"
          type="email"
          autoComplete="email"
          error={errors.email}
        />
        <Field
          id={`${formId}-phone`}
          label="Phone"
          name="phone"
          type="tel"
          autoComplete="tel"
          error={errors.phone}
          optional
        />
        <div>
          <label
            htmlFor={`${formId}-interest`}
            className="mb-2 block text-xs uppercase tracking-[0.16em] text-bathysmal/70"
          >
            Residence interest
          </label>
          <select
            id={`${formId}-interest`}
            name="interest"
            defaultValue={defaultInterest}
            className="w-full border border-bathysmal/20 bg-transparent px-3 py-3 text-sm text-bathysmal outline-none focus:border-goldsands"
          >
            {INTERESTS.map((interest) => (
              <option key={interest} value={interest}>
                {interest}
              </option>
            ))}
          </select>
          {errors.interest ? <p className="mt-1 text-xs text-redington">{errors.interest}</p> : null}
        </div>
      </div>
      <div>
        <label htmlFor={`${formId}-message`} className="mb-2 block text-xs uppercase tracking-[0.16em] text-bathysmal/70">
          Message
        </label>
        <textarea
          id={`${formId}-message`}
          name="message"
          rows={compact ? 4 : 5}
          maxLength={2000}
          className="w-full border border-bathysmal/20 bg-transparent px-3 py-3 text-sm text-bathysmal outline-none focus:border-goldsands"
        />
      </div>
      <div className="hidden" aria-hidden="true">
        <label htmlFor={`${formId}-company`}>Company</label>
        <input id={`${formId}-company`} name="company" tabIndex={-1} autoComplete="off" />
      </div>
      {message ? (
        <p className="text-sm text-redington" role="alert">
          {message}
        </p>
      ) : null}
      <button
        type="submit"
        disabled={status === "submitting"}
        className="cta-gold inline-flex items-center justify-center px-6 py-3 text-xs uppercase tracking-[0.2em] disabled:opacity-60"
      >
        {status === "submitting" ? "Sending" : "Send inquiry"}
      </button>
      <LeadOptInNotice className="text-bathysmal/70" />
      <div className="border-t border-bathysmal/15 pt-4">
        <ComplianceNotice tone="form" />
      </div>
    </form>
  );
}

function Field({
  id,
  label,
  name,
  type = "text",
  autoComplete,
  error,
  optional = false,
}: {
  id: string;
  label: string;
  name: string;
  type?: string;
  autoComplete?: string;
  error?: string;
  optional?: boolean;
}) {
  return (
    <div>
      <label htmlFor={id} className="mb-2 block text-xs uppercase tracking-[0.16em] text-bathysmal/70">
        {label}
        {optional ? <span className="normal-case tracking-normal text-bathysmal/45"> (optional)</span> : null}
      </label>
      <input
        id={id}
        name={name}
        type={type}
        autoComplete={autoComplete}
        className="w-full border border-bathysmal/20 bg-transparent px-3 py-3 text-sm text-bathysmal outline-none focus:border-goldsands"
      />
      {error ? <p className="mt-1 text-xs text-redington">{error}</p> : null}
    </div>
  );
}
