import type { FaqItem } from "@/lib/seo";

/** Homepage FAQ — plain answers; no "fee-simple" wording here. */
export const HOME_FAQS: readonly FaqItem[] = [
  {
    question: "What is a condo-hotel residence?",
    answer:
      "A condo-hotel is a building that looks and runs like a hotel but is divided into individually owned condominium units. At The Beachmaker, buyers receive a deed to a specific Residence; hotel operations may run when you are not in personal use.",
  },
  {
    question: "How is this different from a timeshare?",
    answer:
      "The Beachmaker is recorded deeded condominium real estate in Florida—not a timeshare or points club. Each buyer receives a deed to a specific Residence, with association assessments and hotel program terms defined in the Florida offering documents.",
  },
  {
    question: "What is the Autograph Collection?",
    answer:
      "Autograph Collection is Marriott International's curated portfolio of independent upper-upscale to luxury hotels. Launched in 2009 and spanning 270+ properties worldwide, it is built for hotels with a distinct point of view—not cookie-cutter chain design. Each property is independently owned, with its own local identity, architecture, and signature touches, while meeting Marriott's full-service quality standards and offering full Marriott Bonvoy benefits, including earning and redeeming points, Mobile Key, and elite perks. The Beachmaker is an Autograph Collection Hotel with Marriott Branded Residences.",
  },
  {
    question: "How much personal use do I get?",
    answer:
      "Resort Residences allow up to ninety owner personal-use days per year; continuous full-time occupancy is not permitted for that tier. Each Private Penthouse Residence—Units 801 through 810—permits unlimited personal use and full-time living where the declaration allows, and may be rented as 30-day rentals.",
  },
  {
    question: "Who manages it?",
    answer:
      "Expertly managed, effortless ownership: outside an owner's personal stays, eligible Resort Residences are operated professionally with guest services, housekeeping, maintenance, and hospitality standards. Program enrollment and owner obligations are defined in the condominium documents and hotel management agreement.",
  },
  {
    question: "What does it cost, and what is the deposit schedule?",
    answer:
      "Exact Residence pricing is confirmed with sales for the unit you select. Buyers typically place five thousand dollars at signing as a refundable reservation during the fifteen-day Florida condominium document review, bring total deposits to twenty percent of the purchase price after that review, and pay the remaining eighty percent at closing.",
  },
  {
    question: "Can I see projections?",
    answer:
      "Yes — download the third-party materials prepared by Davidson Hospitality Group, the management company. They are not a guarantee of future results and are not representations of the developer; verify them with your own advisors. These projections were prepared by Davidson Hospitality Group using generic sample deal assumptions. Because rates, occupancy, and operating variables are always subject to change, buyers who want a unit-specific projection should consult directly with Davidson—reach out to our team and we'll be glad to schedule that conversation.",
  },
  {
    question: "What is the current construction status and expected completion date?",
    answer:
      "The Beachmaker is currently under construction. While completion dates are always subject to change, delivery is currently scheduled for Q4 2028.",
  },
  {
    question: "Where is it?",
    answer:
      "The Beachmaker is a preconstruction condominium in Madeira Beach, Florida, about one mile from John's Pass. The offering includes one hundred sixty-one Resort Residences and ten Private Penthouse Residences.",
  },
  {
    question: "Does ownership include Marriott Bonvoy benefits?",
    answer:
      "Your ownership grants you Marriott Bonvoy™ Gold Elite Status (One Gold Elite upgrade per Unit) across 30+ brands, with extended access through 2029—offering you elevated perks, priority recognition, and exceptional experiences worldwide.",
  },
] as const;
