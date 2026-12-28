import type { Metadata } from "next";
import { InnerPage } from "@/components/InnerPage";
import { ResidencesExplorer } from "@/components/ResidencesExplorer";

export const metadata: Metadata = {
  title: "Floor Plans",
  description:
    "Floor plans for King Suite, Double Queen Suite, Cabana Suite, 1 Bedroom Villa Suite, and Hospitality Suite at The Beachmaker.",
  alternates: { canonical: "/floor-plans" },
};

export default function FloorPlansPage() {
  return (
    <InnerPage eyebrow="Floor plans" title="Plans for each" italic="suite type">
      <p className="mb-10 max-w-2xl text-sm leading-7 text-bathysmal/75">
        Open a floor plan to view it larger. Plans are artist&apos;s drawings; dimensions are approximate and subject to change.
      </p>
      <ResidencesExplorer showFloorPlans />
    </InnerPage>
  );
}
