"use client";

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import type { Interest } from "@/lib/site";

type InquiryContextValue = {
  open: boolean;
  interest: Interest;
  openInquiry: (interest?: Interest) => void;
  closeInquiry: () => void;
};

const InquiryContext = createContext<InquiryContextValue | null>(null);

export function InquiryProvider({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false);
  const [interest, setInterest] = useState<Interest>("Resort Residence");

  const openInquiry = useCallback((next?: Interest) => {
    if (next) setInterest(next);
    setOpen(true);
  }, []);

  const closeInquiry = useCallback(() => setOpen(false), []);

  const value = useMemo(
    () => ({ open, interest, openInquiry, closeInquiry }),
    [open, interest, openInquiry, closeInquiry],
  );

  return <InquiryContext.Provider value={value}>{children}</InquiryContext.Provider>;
}

export function useInquiry() {
  const context = useContext(InquiryContext);
  if (!context) {
    throw new Error("useInquiry must be used within InquiryProvider");
  }
  return context;
}
