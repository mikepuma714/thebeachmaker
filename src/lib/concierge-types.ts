export type ConciergeFloorplanAttachment = {
  kind: "floorplan";
  id: string;
  title: string;
  subtitle: string;
  imageUrl: string;
  specs: { label: string; value: string }[];
};

export type ConciergeProjectionAttachment = {
  kind: "projection";
  id: "davidson-suites" | "davidson-king-queen";
  title: string;
  subtitle: string;
  downloadUrl: string;
  metrics: { label: string; value: string; highlight?: boolean }[];
  sections: { heading: string; rows: { label: string; value: string }[] }[];
  disclaimer: string;
};

export type ConciergeInventoryUnitAttachment = {
  kind: "inventory-unit";
  id: string;
  unit: string;
  floor: number;
  type: string;
  category: string;
  acSqft: number;
  balconySqft: number;
  totalSqft: number;
  priceLabel: string;
  status: string;
  sleepsLabel: string | null;
  detailPrompt: string;
};

export type ConciergeAttachment =
  | ConciergeFloorplanAttachment
  | ConciergeProjectionAttachment
  | ConciergeInventoryUnitAttachment;

export type ConciergeApiResponse = {
  ok: boolean;
  reply?: string;
  /** Self-qualified CTA bar after pricing / deposit / Davidson answers. */
  showInquiryCta?: boolean;
  /** Context note for the optional Inquire / Reserve form. */
  inquiryContext?: string;
  attachments?: ConciergeAttachment[];
  error?: string;
};
