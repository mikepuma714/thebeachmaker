export const LEAD_OPT_IN_COPY =
  "By submitting, you agree to receive communications from The Beachmaker via phone, SMS, and email. Message & data rates may apply; reply STOP to opt out at any time.";

export function LeadOptInNotice({ className = "" }: { className?: string }) {
  return (
    <p
      className={`text-[11px] leading-4 text-current/70 ${className}`.trim()}
      data-lead-opt-in
    >
      {LEAD_OPT_IN_COPY}
    </p>
  );
}
