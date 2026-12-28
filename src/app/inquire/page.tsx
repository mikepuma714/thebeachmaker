import type { Metadata } from "next";
import { InnerPage } from "@/components/InnerPage";
import { InquiryForm } from "@/components/InquiryForm";
import { DISCLOSURE, siteUrl } from "@/lib/site";

export const metadata: Metadata = {
  title: "Inquire",
  description:
    "Inquire about a Resort Residence, a Private Penthouse Residence, or Founders Club at The Beachmaker in Madeira Beach.",
  alternates: { canonical: "/inquire" },
  openGraph: {
    url: `${siteUrl()}/inquire`,
    images: [{ url: "/images/exterior-gulf-side-sunset-hero.webp", width: 1600, height: 900 }],
  },
};

export default function InquirePage() {
  return (
    <InnerPage eyebrow="Inquire" title="Founders Club" italic="and Residence inquiry">
      <div className="grid gap-10 lg:grid-cols-[0.8fr_1.2fr]">
        <div>
          <p className="max-w-md text-sm leading-7 text-ink-soft">
            Share your interest in a Resort Residence, a Private Penthouse Residence, or Founders Club. Pricing,
            availability, and purchase documents are confirmed directly with the sales team.
          </p>
          <div className="mt-8 space-y-3 text-[11px] leading-5 text-ink-soft/80">
            {DISCLOSURE.map((paragraph) => (
              <p key={paragraph.slice(0, 32)}>{paragraph}</p>
            ))}
          </div>
        </div>
        <div className="border border-ink/15 bg-ivory/40 p-6 md:p-8">
          <InquiryForm />
        </div>
      </div>
    </InnerPage>
  );
}
