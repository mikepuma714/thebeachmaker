import "server-only";

import { getRoomTypeSleeps, ROOM_TYPES, sleepsBadgeLabel } from "@/data/roomTypes";
import { signProjectionToken } from "@/lib/server/concierge-attachments";
import {
  computeDepositSchedule,
  formatUsd,
  PRIVATE_UNITS,
  type PrivateUnit,
} from "@/lib/server/private-concierge-data";
import type {
  PublicUnit,
  RoomTypeId,
  RoomTypeSummary,
  TierId,
  TierSummary,
} from "@/lib/availability/types";

export type {
  DepositSchedule,
  PublicUnit,
  RoomTypeId,
  RoomTypeSummary,
  TierId,
  TierSummary,
} from "@/lib/availability/types";

const ROOM_HERO: Record<RoomTypeId, string> = {
  king: "/images/suite-king-living-area.webp",
  "double-queen": "/images/suite-double-queen-room.webp",
  cabana: "/images/suite-king-bedroom.webp",
  villa: "/images/suite-king-living-area.webp",
  family: "/images/suite-double-queen-bedroom.webp",
  hospitality: "/images/suite-double-queen-room.webp",
  penthouse: "/images/schemes/scheme-a-whitewashed-driftwood-living-room.webp",
};

const ROOM_SHORT: Record<RoomTypeId, string> = {
  king: "King",
  "double-queen": "Double Queen",
  cabana: "Cabana",
  villa: "One Bedroom Villa",
  family: "Family Suite",
  hospitality: "Hospitality / Executive",
  penthouse: "Private Penthouse Residences",
};

function roomTypeIdForUnit(unit: PrivateUnit): RoomTypeId {
  const hay = `${unit.category} ${unit.type}`.toLowerCase();
  if (/family|bunk/.test(hay)) return "family";
  if (/hospitality|entertainment|executive/.test(hay)) return "hospitality";
  if (/cabana/.test(hay)) return "cabana";
  if (/double\s*queen/.test(hay)) return "double-queen";
  if (/penthouse/.test(hay)) return "penthouse";
  if (/villa|1\s*bedroom|one[\s-]?bedroom/.test(hay)) return "villa";
  return "king";
}

function tierIdForRoomType(id: RoomTypeId): TierId {
  if (id === "penthouse") return "penthouse";
  if (id === "king" || id === "double-queen" || id === "cabana") return "standard";
  return "premium";
}

function activePricedUnits(): PrivateUnit[] {
  return PRIVATE_UNITS.filter((u) => u.status === "Active" && u.available && u.price != null);
}

export function getPublicUnits(): PublicUnit[] {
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

export function getRoomTypeSummaries(units: PublicUnit[]): RoomTypeSummary[] {
  return (ROOM_TYPES.map((rt) => rt.id) as RoomTypeId[]).map((id) => {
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
      floorplan:
        config.floorplan ??
        (id === "penthouse" ? "/images/penthouse-unit-type-diagram.png" : null),
      heroImage: ROOM_HERO[id],
      availableCount: matches.length,
      price,
      priceLabel: price != null ? formatUsd(price) : null,
      sampleAcSqft: matches[0]?.acSqft ?? null,
      sampleTotalSqft: matches[0]?.totalSqft ?? null,
    };
  });
}

export function getTierSummaries(units: PublicUnit[]): TierSummary[] {
  const standard = units.filter((u) => u.tierId === "standard");
  const premium = units.filter((u) => u.tierId === "premium");
  const penthouse = units.filter((u) => u.tierId === "penthouse");
  const phPrices = penthouse.map((u) => u.price).sort((a, b) => a - b);

  return [
    {
      id: "standard",
      title: "King, Double Queen & Cabana Suites",
      priceLabel: formatUsd(837_583),
      priceNote: "King · Double Queen · Cabana",
      availableCount: standard.length,
      roomTypeIds: ["king", "double-queen", "cabana"],
    },
    {
      id: "premium",
      title: "Premium Suites",
      priceLabel: formatUsd(1_898_593),
      priceNote: "One Bedroom Villas · Family Suites · Hospitality · Executive",
      availableCount: premium.length,
      roomTypeIds: ["villa", "family", "hospitality"],
    },
    {
      id: "penthouse",
      title: "Private Penthouse Residences",
      priceLabel:
        phPrices.length >= 2
          ? `${formatUsd(phPrices[0])} – ${formatUsd(phPrices[phPrices.length - 1])}`
          : phPrices.length === 1
            ? formatUsd(phPrices[0])
            : `${formatUsd(3_270_000)} – ${formatUsd(4_339_500)}`,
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
