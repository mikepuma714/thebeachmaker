import type { Metadata } from "next";
import { InnerPage } from "@/components/InnerPage";
import { ResidencesExplorer } from "@/components/ResidencesExplorer";

export const metadata: Metadata = {
  title: "Residences",
  description:
    "Explore King, Double Queen, Cabana, 1 Bedroom Villa, and Hospitality suites at The Beachmaker in Madeira Beach.",
  alternates: { canonical: "/residences" },
};

export default function ResidencesPage() {
  return (
    <InnerPage
      eyebrow="Residences"
      title="The residence collection"
      italic="floors 4 through 7"
    >
      <p className="mb-10 max-w-2xl text-sm leading-7 text-bathysmal/75">
        Five suite types make up the 161 exclusive residences. Select a floor and a suite type to review renderings and floor plans. Availability is confirmed by inquiry.
      </p>
      <ResidencesExplorer />
    </InnerPage>
  );
}
