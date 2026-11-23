// Verified 3D / 360° experiences. An entry becomes visible only when every required field is
// present, its verification and publication status say so, and the immersiveMediaVerified
// publication gate is open. Until then the Experiences page shows each reference as not yet
// available; nothing is simulated with panoramas, renders or static images in the meantime.
// Kept free of imports so scripts/check-publication-gates.cjs can load it directly.

export const REQUIRED_FIELDS = Object.freeze([
  "id",
  "collectionReference",
  "title",
  "mediaReference",
  "captureType",
  "checksum",
  "verificationStatus",
  "approvalRecord",
  "publicationPermission",
]);

export const CAPTURE_TYPES = Object.freeze(["3d", "360-photo", "360-video"]);

// One slot per collection reference. collectionReference stays null until the CRESTON I–IV
// to Type A–D mapping is approved, so no capture can be attached to a guessed collection.
export const EXPERIENCE_3D = Object.freeze([
  { id: "creston-i", label: "CRESTON I", collectionReference: null, verificationStatus: "PENDING_VERIFICATION", publicationPermission: false },
  { id: "creston-ii", label: "CRESTON II", collectionReference: null, verificationStatus: "PENDING_VERIFICATION", publicationPermission: false },
  { id: "creston-iii", label: "CRESTON III", collectionReference: null, verificationStatus: "PENDING_VERIFICATION", publicationPermission: false },
  { id: "creston-iv", label: "CRESTON IV", collectionReference: null, verificationStatus: "PENDING_VERIFICATION", publicationPermission: false },
]);

// Field-level reasons an entry cannot be shown; an empty list means it may be activated.
export function experienceProblems(entry, gateOpen) {
  const problems = REQUIRED_FIELDS.filter((f) => entry[f] === undefined || entry[f] === null || entry[f] === "").map((f) => `missing ${f}`);
  if (entry.captureType && !CAPTURE_TYPES.includes(entry.captureType)) problems.push(`unknown captureType ${entry.captureType}`);
  if (entry.verificationStatus !== "APPROVED") problems.push(`verificationStatus is ${entry.verificationStatus}`);
  if (entry.publicationPermission !== true) problems.push("no publication permission");
  if (!gateOpen) problems.push("immersiveMediaVerified gate is closed");
  return problems;
}

export const isActiveExperience = (entry, gateOpen) => experienceProblems(entry, gateOpen).length === 0;
