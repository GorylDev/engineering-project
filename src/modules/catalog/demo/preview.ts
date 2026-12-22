import type { DemoPerfume, PerfumePreview } from "../preview-types";

export function toPreview(profile: DemoPerfume): PerfumePreview {
  return {
    ...profile,
    notesComplete: true,
    notes: [
      { name: profile.notes.opening, phase: "OPENING" },
      { name: profile.notes.heart, phase: "HEART" },
      { name: profile.notes.base, phase: "BASE" },
    ],
  };
}
