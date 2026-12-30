import { Suspense } from "react";
import { connection } from "next/server";
import { JsonLd } from "@/components/JsonLd";
import { V3Home } from "@/components/v3/V3Home";
import { V3_HOME_FAQS } from "@/data/v3Faq";
import { getArticles } from "@/lib/articles";
import {
  getActiveResidenceCount,
  getProjectionDownloadUrls,
  getV3PublicUnits,
  getV3RoomTypeSummaries,
  getV3TierSummaries,
} from "@/lib/v3/inventory";
import { DISCLOSURE } from "@/lib/site";
import { homepageGraphJsonLd } from "@/lib/seo";

export default function HomePage() {
  return (
    <>
      <JsonLd data={homepageGraphJsonLd(V3_HOME_FAQS)} />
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
  const articles = await getArticles();

  return (
    <V3Home
      units={units}
      roomTypes={roomTypes}
      tiers={tiers}
      residencesLeft={residencesLeft}
      projectionUrls={projectionUrls}
      disclosure={disclosure}
      articles={articles}
    />
  );
}