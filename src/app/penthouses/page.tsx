import type { Metadata } from "next";
import { InnerPage } from "@/components/InnerPage";
import { PenthouseShowcase } from "@/components/PenthouseShowcase";
import { siteUrl } from "@/lib/site";

export const metadata: Metadata = {
  title: "Private Penthouse Residences",
  description:
    "Ten Private Penthouse Residences at The Beachmaker, Units 801–810 — unlimited personal use, 2,180–2,986 SF interiors, balconies up to 1,474 SF, and Design Poole schemes.",
  alternates: { canonical: "/penthouses" },
  openGraph: {
    url: `${siteUrl()}/penthouses`,
    images: [{ url: "/images/exterior-gulf-side-sunset-hero.webp", width: 1600, height: 900 }],
  },
};

export default function PenthousesPage() {
  return (
    <InnerPage eyebrow="Penthouses" title="Ten Private Penthouse Residences" italic="Units 801–810">
      <PenthouseShowcase />
    </InnerPage>
  );
}
