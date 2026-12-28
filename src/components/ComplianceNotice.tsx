import { DISCLOSURE } from "@/lib/site";

export function ComplianceNotice({
  tone = "footer",
}: {
  tone?: "footer" | "form";
}) {
  const text =
    tone === "footer"
      ? "text-[12px] leading-5 text-ivory/90 md:text-[13px] md:leading-6"
      : "text-[11px] leading-5 text-bathysmal/80";

  return (
    <div className={`space-y-3 ${text}`} data-compliance-notice>
      {DISCLOSURE.map((paragraph) => (
        <p key={paragraph.slice(0, 48)} className="font-medium tracking-[0.01em]">
          {paragraph}
        </p>
      ))}
    </div>
  );
}
