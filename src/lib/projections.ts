/** Shared Davidson Hospitality Group projection disclosures (public site). */
export const PROJECTION_DISCLOSURE =
  "These are third-party projections prepared by Davidson Hospitality Group, the management company. They are not a guarantee of future results and are not representations of the developer.";

export const PROJECTION_UNIT_SPECIFIC_NOTE =
  "These projections were prepared by Davidson Hospitality Group using generic sample deal assumptions. Because rates, occupancy, and operating variables are always subject to change, buyers who want a unit-specific projection should consult directly with Davidson—reach out to our team and we'll be glad to schedule that conversation.";

export function projectionDisclosureParagraphs(): string[] {
  return [PROJECTION_DISCLOSURE, PROJECTION_UNIT_SPECIFIC_NOTE];
}
