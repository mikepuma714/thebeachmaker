import type { Metadata } from "next";
import { FaqList } from "@/components/FaqList";
import { InnerPage } from "@/components/InnerPage";
import { JsonLd } from "@/components/JsonLd";
import { FAQS, siteUrl } from "@/lib/site";

export const metadata: Metadata = {
  title: "FAQ",
  description:
    "Answers about The Beachmaker fee-simple ownership, 90 personal-use days, Private Penthouse Residences, Autograph Collection management, Founders Club, and Madeira Beach.",
  alternates: { canonical: "/faq" },
  openGraph: {
    url: `${siteUrl()}/faq`,
    images: [{ url: "/images/exterior-gulf-side-sunset-hero.webp", width: 1600, height: 900 }],
  },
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
    <InnerPage eyebrow="FAQ" title="Direct answers" italic="buyers ask first">
      <JsonLd data={faq} />
      <FaqList items={FAQS} />
    </InnerPage>
  );
}
