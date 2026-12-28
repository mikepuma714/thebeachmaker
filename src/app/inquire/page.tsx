import type { Metadata } from "next";
import { InnerPage } from "@/components/InnerPage";
import { InquiryForm } from "@/components/InquiryForm";

export const metadata: Metadata = {
  title: "Inquire",
  description:
    "Inquire about a resort residence, a Level 8 private home, or Founders Club at The Beachmaker in Madeira Beach.",
  alternates: { canonical: "/inquire" },
};

export default function InquirePage() {
  return (
    <InnerPage eyebrow="Inquire" title="Founders Club" italic="and residence inquiry">
      <div className="grid gap-10 lg:grid-cols-[0.8fr_1.2fr]">
        <p className="max-w-md text-sm leading-7 text-bathysmal/75">
          Share your interest in a resort residence, a Level 8 private home, or Founders Club. Pricing, availability, and purchase documents are confirmed directly with the sales team.
        </p>
        <div className="border border-bathysmal/15 p-6 md:p-8">
          <InquiryForm />
        </div>
      </div>
    </InnerPage>
  );
}
