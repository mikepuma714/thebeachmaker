import type { TierId } from "@/lib/availability/types";

export const EXPLORE_TIER_EVENT = "beachmaker:explore-tier";

export type ExploreTierDetail = { tierId: TierId };

export function exploreTier(tierId: TierId) {
  if (typeof window === "undefined") return;
  window.dispatchEvent(
    new CustomEvent<ExploreTierDetail>(EXPLORE_TIER_EVENT, { detail: { tierId } }),
  );
  window.setTimeout(() => {
    document.getElementById("available")?.scrollIntoView({ behavior: "smooth", block: "start" });
  }, 40);
}
