export type V3RoomTypeId =
  | "king"
  | "double-queen"
  | "cabana"
  | "villa"
  | "family"
  | "hospitality"
  | "penthouse";

export type V3TierId = "standard" | "premium" | "penthouse";

export type V3DepositSchedule = {
  dueAtSigning: number;
  totalDeposit20Pct: number;
  additionalAfter15DayReview: number;
  dueAtClosing80Pct: number;
};

export type V3PublicUnit = {
  unit: string;
  floor: number;
  type: string;
  category: string;
  roomTypeId: V3RoomTypeId;
  tierId: V3TierId;
  acSqft: number;
  balconySqft: number;
  totalSqft: number;
  price: number;
  priceLabel: string;
  sleeps: number | null;
  sleepsLabel: string | null;
  deposit: V3DepositSchedule;
};

export type V3RoomTypeSummary = {
  id: V3RoomTypeId;
  name: string;
  shortName: string;
  tierId: V3TierId;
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

export type V3TierSummary = {
  id: V3TierId;
  title: string;
  priceLabel: string;
  priceNote: string;
  availableCount: number;
  roomTypeIds: V3RoomTypeId[];
};