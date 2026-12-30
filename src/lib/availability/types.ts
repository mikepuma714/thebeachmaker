export type RoomTypeId =
  | "king"
  | "double-queen"
  | "cabana"
  | "villa"
  | "family"
  | "hospitality"
  | "penthouse";

export type TierId = "standard" | "premium" | "penthouse";

export type DepositSchedule = {
  dueAtSigning: number;
  totalDeposit20Pct: number;
  additionalAfter15DayReview: number;
  dueAtClosing80Pct: number;
};

export type PublicUnit = {
  unit: string;
  floor: number;
  type: string;
  category: string;
  roomTypeId: RoomTypeId;
  tierId: TierId;
  acSqft: number;
  balconySqft: number;
  totalSqft: number;
  price: number;
  priceLabel: string;
  sleeps: number | null;
  sleepsLabel: string | null;
  deposit: DepositSchedule;
};

export type RoomTypeSummary = {
  id: RoomTypeId;
  name: string;
  shortName: string;
  tierId: TierId;
  sleeps: number | null;
  sleepsLabel: string | null;
  floorplan: string | null;
  heroImage: string;
  availableCount: number;
  price: number | null;
  priceLabel: string | null;
  sampleAcSqft: number | null;
  sampleTotalSqft: number | null;
};

export type TierSummary = {
  id: TierId;
  title: string;
  priceLabel: string;
  priceNote: string;
  availableCount: number;
  roomTypeIds: RoomTypeId[];
};
