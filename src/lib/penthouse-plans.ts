/** Per-unit Private Penthouse floor plans (linen composites). */
export function penthouseUnitFloorplan(unit: string): string {
  const n = unit.replace(/\D/g, "");
  return `/images/floorplans/penthouses/unit-${n}.webp`;
}

export const PENTHOUSE_UNIT_IDS = [
  "801",
  "802",
  "803",
  "804",
  "805",
  "806",
  "807",
  "808",
  "809",
  "810",
] as const;
