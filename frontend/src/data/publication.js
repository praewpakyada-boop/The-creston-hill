/**
 * Fail-closed pre-publication controls.
 * Each false gate requires documented owner/legal/technical approval before activation.
 * Keeping this registry explicit prevents a visual preview from silently turning into
 * a public claim, a boundary overlay, a 3D experience, or an untested enquiry workflow.
 */
export const PUBLICATION_GATES = Object.freeze({
  canonicalLogoSvgApproved: false,
  cadastralGeometryApproved: false,
  romanCollectionMappingApproved: false,
  immersiveMediaVerified: false,
  visitorEntranceApproved: false,
  developerLegalNameApproved: false,
  officialContactApproved: false,
  enquiryBackendVerified: false,
  ivoryBandApproved: false,
});

/** Pending comparison only; do not change the Tailwind colour token without sign-off. */
export const IVORY_CANDIDATES = Object.freeze({
  existing: "#F5F1E9",
  warmer: "#F2ECCD",
});
