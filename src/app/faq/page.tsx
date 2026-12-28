import type { Metadata } from "next";
import { FaqList } from "@/components/FaqList";
import { InnerPage } from "@/components/InnerPage";
import { JsonLd } from "@/components/JsonLd";
import { FAQS } from "@/lib/site";

export const metadata: Metadata = {
  title: "FAQ",
  description:
    "Answers about The Beachmaker, Autograph Collection Residences, Level 8 private homes, Founders Club, amenities, and Madeira Beach.",
  alternates: { canonical: "/faq" },
};

export default function FaqPage() {
  const faq = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: FAQS.map((item) => ({
      "@type": "Question",
      name: item.question,
      acceptedAnswer: { "@type": "Answer", text: item.answer },
    })),
  };

  return (
    <InnerPage eyebrow="FAQ" title="Buyer questions" italic="answered plainly">
      <JsonLd data={faq} />
      <FaqList items={FAQS} />
    </InnerPage>
  );
}
