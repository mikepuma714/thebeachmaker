import type { Metadata } from "next";
import { InnerPage } from "@/components/InnerPage";
import { Level8Showcase } from "@/components/Level8Showcase";

export const metadata: Metadata = {
  title: "Level 8 Private Residences",
  description:
    "Level 8 private Residences at The Beachmaker, Units 801 through 810 — 2,180–2,986 SF interiors, balconies up to 1,474 SF, and Design Poole schemes.",
  alternates: { canonical: "/level-8" },
};

export default function Level8Page() {
  return (
    <InnerPage eyebrow="Level 8" title="Ten private Residences" italic="Units 801–810">
      <Level8Showcase />
    </InnerPage>
  );
}
