import { Suspense } from "react";
import { connection } from "next/server";
import { JsonLd } from "@/components/JsonLd";
import { V3Home } from "@/components/v3/V3Home";
import {
  getActiveResidenceCount,
  getProjectionDownloadUrls,
  getV3PublicUnits,
  getV3RoomTypeSummaries,
  getV3TierSummaries,
} from "@/lib/v3/inventory";
import { DISCLOSURE, FAQS } from "@/lib/site";
import { homepageGraphJsonLd } from "@/lib/seo";

export default function HomePage() {
  return (
    <>
      <JsonLd data={homepageGraphJsonLd(FAQS)} />
      <Suspense fallback={<div className="min-h-dvh bg-bathysmal" />}>
        <HomeInventory />
      </Suspense>
    </>
  );
}

async function HomeInventory() {
  await connection();
  const units = getV3PublicUnits();
  const roomTypes = getV3RoomTypeSummaries(units);
  const tiers = getV3TierSummaries(units);
  const residencesLeft = getActiveResidenceCount();
  const projectionUrls = getProjectionDownloadUrls();
  const disclosure = DISCLOSURE.join("\n\n");

  return (
    <V3Home
      units={units}
      roomTypes={roomTypes}
      tiers={tiers}
      residencesLeft={residencesLeft}
      projectionUrls={projectionUrls}
      disclosure={disclosure}
    />
  );
}