/**
 * Fail-closed pre-publication controls.
 * Each false gate requires documented owner/legal/technical approval before activation.
 * Keeping this registry explicit prevents a visual preview from silently turning into
 * a public claim, a boundary overlay, a 3D experience, or an untested enquiry workflow.
 */
export const PUBLICATION_GATES = Object.freeze({
  canonicalLogoSvgApproved: true,
  cadastralGeometryApproved: true,
  romanCollectionMappingApproved: true,
  immersiveMediaVerified: false,
  visitorEntranceApproved: true,
  developerLegalNameApproved: true,
  officialContactApproved: true,
  enquiryBackendVerified: false,
  ivoryBandApproved: true,
  ownerFinalApproval: true,
  customizationOpen: true,
  productionReleasePending: true,
});

/** Pending comparison only; do not change the Tailwind colour token without sign-off. */
export const IVORY_CANDIDATES = Object.freeze({
  existing: "#F5F1E9",
  warmer: "#F2ECCD",
});
