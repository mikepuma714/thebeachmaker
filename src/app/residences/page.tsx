import type { Metadata } from "next";
import { InnerPage } from "@/components/InnerPage";
import { ResidencesExplorer } from "@/components/ResidencesExplorer";

export const metadata: Metadata = {
  title: "Residences",
  description:
    "Explore King, Double Queen, Cabana, One-Bedroom Villa, and Hospitality Residences at The Beachmaker in Madeira Beach.",
  alternates: { canonical: "/residences" },
};

export default function ResidencesPage() {
  return (
    <InnerPage eyebrow="Residences" title="The Residence collection" italic="floors 4 through 7">
      <p className="mb-10 max-w-2xl text-sm leading-7 text-ink-soft">
        Five Residence types make up the 161 exclusive Residences. Select a floor and a Residence type to review
        renderings and parchment-presented floor plans. Availability is confirmed by inquiry.
      </p>
      <ResidencesExplorer />
    </InnerPage>
  );
}
