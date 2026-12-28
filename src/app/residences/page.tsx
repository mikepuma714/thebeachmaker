import type { Metadata } from "next";
import { InnerPage } from "@/components/InnerPage";
import { ResidencesExplorer } from "@/components/ResidencesExplorer";
import { siteUrl } from "@/lib/site";

export const metadata: Metadata = {
  title: "Residences",
  description:
    "Explore 161 fee-simple Resort Residences at The Beachmaker — King, Double Queen, Cabana, One-Bedroom Villa, and Hospitality Residences with 90 personal-use days per year.",
  alternates: { canonical: "/residences" },
  openGraph: {
    url: `${siteUrl()}/residences`,
    images: [{ url: "/images/exterior-gulf-side-sunset-hero.webp", width: 1600, height: 900 }],
  },
};

export default function ResidencesPage() {
  return (
    <InnerPage eyebrow="Residences" title="161 fee-simple Resort Residences" italic="floors 4 through 7">
      <p className="mb-10 max-w-2xl text-sm leading-7 text-ink-soft">
        Five Residence types make up the 161 exclusive Resort Residences. Owners receive 90 days of personal use per
        year; outside those stays, Marriott’s Autograph Collection hotel operates the Residence hands-off.
      </p>
      <ResidencesExplorer />
    </InnerPage>
  );
}
