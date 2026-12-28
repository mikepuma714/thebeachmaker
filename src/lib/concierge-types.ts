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

export type ConciergeAttachment = ConciergeFloorplanAttachment | ConciergeProjectionAttachment;

export type ConciergeApiResponse = {
  ok: boolean;
  reply?: string;
  requiresLeadUnlock?: boolean;
  attachments?: ConciergeAttachment[];
  error?: string;
};
