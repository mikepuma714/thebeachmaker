import "server-only";

import { getRoomTypeSleeps, ROOM_TYPES, sleepsBadgeLabel } from "@/data/roomTypes";
import {
  computeDepositSchedule,
  formatUsd,
  PRIVATE_UNITS,
  type PrivateUnit,
} from "@/lib/server/private-concierge-data";
import { signProjectionToken } from "@/lib/server/concierge-attachments";
import type {
  V3PublicUnit,
  V3RoomTypeId,
  V3RoomTypeSummary,
  V3TierId,
  V3TierSummary,
} from "@/lib/v3/types";

export type {
  V3PublicUnit,
  V3RoomTypeId,
  V3RoomTypeSummary,
  V3TierId,
  V3TierSummary,
} from "@/lib/v3/types";

const ROOM_HERO: Record<V3RoomTypeId, string> = {
  king: "/images/suite-king-living-area.webp",
  "double-queen": "/images/suite-double-queen-room.webp",
  cabana: "/images/suite-king-bedroom.webp",
  villa: "/images/suite-king-living-area.webp",
  family: "/images/suite-double-queen-bedroom.webp",
  hospitality: "/images/suite-double-queen-room.webp",
  penthouse: "/images/schemes/scheme-a-whitewashed-driftwood-living-room.webp",
};

const ROOM_SHORT: Record<V3RoomTypeId, string> = {
  king: "King",
  "double-queen": "Double Queen",
  cabana: "Cabana",
  villa: "One Bedroom Villa",
  family: "Family Suite",
  hospitality: "Hospitality / Executive",
  penthouse: "Penthouse",
};

function roomTypeIdForUnit(unit: PrivateUnit): V3RoomTypeId {
  const hay = `${unit.category} ${unit.type}`.toLowerCase();
  if (/family|bunk/.test(hay)) return "family";
  if (/hospitality|entertainment|executive/.test(hay)) return "hospitality";
  if (/cabana/.test(hay)) return "cabana";
  if (/double\s*queen/.test(hay)) return "double-queen";
  if (/penthouse/.test(hay)) return "penthouse";
  if (/villa|1\s*bedroom|one[\s-]?bedroom/.test(hay)) return "villa";
  return "king";
}

function tierIdForRoomType(id: V3RoomTypeId): V3TierId {
  if (id === "penthouse") return "penthouse";
  if (id === "king" || id === "double-queen" || id === "cabana") return "standard";
  return "premium";
}

function activePricedUnits(): PrivateUnit[] {
  return PRIVATE_UNITS.filter((u) => u.status === "Active" && u.available && u.price != null);
}

export function getActiveResidenceCount(): number {
  return activePricedUnits().filter((u) => roomTypeIdForUnit(u) !== "penthouse").length;
}

export function getV3PublicUnits(): V3PublicUnit[] {
  return activePricedUnits()
    .map((u) => {
      const roomTypeId = roomTypeIdForUnit(u);
      const sleeps = getRoomTypeSleeps(roomTypeId);
      const price = u.price as number;
      return {
        unit: u.unit,
        floor: u.floor,
        type: u.type,
        category: u.category,
        roomTypeId,
        tierId: tierIdForRoomType(roomTypeId),
        acSqft: u.acSqft,
        balconySqft: u.balconySqft,
        totalSqft: u.totalSqft,
        price,
        priceLabel: formatUsd(price),
        sleeps,
        sleepsLabel: sleepsBadgeLabel(sleeps),
        deposit: computeDepositSchedule(price),
      };
    })
    .sort((a, b) => a.floor - b.floor || a.unit.localeCompare(b.unit, undefined, { numeric: true }));
}

export function getV3RoomTypeSummaries(units: V3PublicUnit[]): V3RoomTypeSummary[] {
  return (ROOM_TYPES.map((rt) => rt.id) as V3RoomTypeId[]).map((id) => {
    const config = ROOM_TYPES.find((rt) => rt.id === id)!;
    const matches = units.filter((u) => u.roomTypeId === id);
    const price = matches[0]?.price ?? null;
    return {
      id,
      name: config.name,
      shortName: ROOM_SHORT[id],
      tierId: tierIdForRoomType(id),
      sleeps: config.sleeps,
      sleepsLabel: sleepsBadgeLabel(config.sleeps),
      floorplan: config.floorplan ?? (id === "penthouse" ? "/images/penthouse-unit-type-diagram.png" : null),
      heroImage: ROOM_HERO[id],
      availableCount: matches.length,
      price,
      priceLabel: price != null ? formatUsd(price) : null,
      sampleAcSqft: matches[0]?.acSqft ?? null,
      sampleTotalSqft: matches[0]?.totalSqft ?? null,
    };
  });
}

export function getV3TierSummaries(units: V3PublicUnit[]): V3TierSummary[] {
  const standard = units.filter((u) => u.tierId === "standard");
  const premium = units.filter((u) => u.tierId === "premium");
  const penthouse = units.filter((u) => u.tierId === "penthouse");
  const phPrices = penthouse.map((u) => u.price).sort((a, b) => a - b);

  return [
    {
      id: "standard",
      title: "King & Double Queen Suites",
      priceLabel: formatUsd(837583),
      priceNote: "King, Double Queen, and Cabana",
      availableCount: standard.length,
      roomTypeIds: ["king", "double-queen", "cabana"],
    },
    {
      id: "premium",
      title: "Premium Suites",
      priceLabel: formatUsd(1898593),
      priceNote: "Villas, Family, Entertainment, Hospitality, Executive",
      availableCount: premium.length,
      roomTypeIds: ["villa", "family", "hospitality"],
    },
    {
      id: "penthouse",
      title: "Private Penthouses",
      priceLabel:
        phPrices.length >= 2
          ? `${formatUsd(phPrices[0])} – ${formatUsd(phPrices[phPrices.length - 1])}`
          : phPrices.length === 1
            ? formatUsd(phPrices[0])
            : "Sold out",
      priceNote: "Individual penthouse pricing",
      availableCount: penthouse.length,
      roomTypeIds: ["penthouse"],
    },
  ];
}

export function getProjectionDownloadUrls() {
  return {
    suites: `/api/concierge/projection-doc?type=suites&token=${signProjectionToken("suites")}`,
    kingQueen: `/api/concierge/projection-doc?type=king-queen&token=${signProjectionToken("king-queen")}`,
  };
}

export { formatUsd, computeDepositSchedule };
