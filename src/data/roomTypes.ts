/**
 * Public room-type config. `sleeps` is counted from each type's floor plan
 * (king=2, queen=2, bunk=1 each, sofa=2). Null when no furniture floor plan exists.
 */
export type RoomTypeConfig = {
  id: string;
  name: string;
  /** Guest capacity from floor-plan bed/sofa count. Null when no plan. */
  sleeps: number | null;
  /** Primary floor plan used for the sleeps count (relative to /public). */
  floorplan?: string;
};

export const ROOM_TYPES: RoomTypeConfig[] = [
  {
    id: "king",
    name: "King Residences",
    sleeps: 4,
    floorplan: "/images/floorplans/floorplan-king-suite-a.webp",
  },
  {
    id: "double-queen",
    name: "Double Queen Residences",
    sleeps: 6,
    floorplan: "/images/floorplans/floorplan-double-queen-suite-a.webp",
  },
  {
    id: "cabana",
    name: "Cabana Residences",
    sleeps: 4,
    floorplan: "/images/floorplans/floorplan-cabana-suite.webp",
  },
  {
    id: "villa",
    name: "One Bedroom Villas",
    sleeps: 4,
    floorplan: "/images/floorplans/floorplan-1br-villa-a.webp",
  },
  {
    id: "family",
    name: "Family Suites",
    sleeps: 6,
    floorplan: "/images/floorplans/floorplan-1br-bunk-villa-e.webp",
  },
  {
    id: "hospitality",
    name: "Hospitality Residences",
    sleeps: 4,
    floorplan: "/images/floorplans/floorplan-hospitality-suite-double-queen.webp",
  },
  {
    id: "penthouse",
    name: "Private Penthouse Residences",
    /** Level 8 unit-type diagram shows furniture, but layouts vary by unit — no single sleeps. */
    sleeps: null,
  },
];

export function getRoomTypeSleeps(id: string): number | null {
  return ROOM_TYPES.find((item) => item.id === id)?.sleeps ?? null;
}

export function sleepsBadgeLabel(sleeps: number | null | undefined): string | null {
  if (sleeps == null || sleeps <= 0) return null;
  return `Sleeps up to ${sleeps}`;
}
