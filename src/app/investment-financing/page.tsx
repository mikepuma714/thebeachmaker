import type { Metadata } from "next";
import { GuidePage } from "@/components/GuidePage";
import { OG_IMAGE } from "@/lib/seo";
import { INVESTMENT_GUIDE } from "@/lib/seo-guides";
import { siteUrl } from "@/lib/site";

const guide = INVESTMENT_GUIDE;

export const metadata: Metadata = {
  title: guide.title,
  description: guide.description,
  alternates: { canonical: guide.path },
  openGraph: {
    title: guide.title,
    description: guide.description,
    url: `${siteUrl()}${guide.path}`,
    images: [{ ...OG_IMAGE }],
  },
};

export default function InvestmentFinancingPage() {
  return <GuidePage {...guide} />;
}
