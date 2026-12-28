import type { Metadata } from "next";
import { InnerPage } from "@/components/InnerPage";
import { ResidencesExplorer } from "@/components/ResidencesExplorer";

export const metadata: Metadata = {
  title: "Floor Plans",
  description:
    "Floor plans for King, Double Queen, Cabana, One-Bedroom Villa, and Hospitality Residences at The Beachmaker.",
  alternates: { canonical: "/floor-plans" },
};

export default function FloorPlansPage() {
  return (
    <InnerPage eyebrow="Floor plans" title="Plans for each" italic="Residence type">
      <p className="mb-10 max-w-2xl text-sm leading-7 text-ink-soft">
        Every floor plan is presented on a warm parchment drawing surface. Zoom for a closer reading. Plans are
        artist&apos;s drawings; dimensions are approximate and subject to change.
      </p>
      <ResidencesExplorer showFloorPlans />
    </InnerPage>
  );
}
