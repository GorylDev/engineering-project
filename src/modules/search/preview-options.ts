import "server-only";
import { concentrations, families, occasions, type PerfumePreview } from "../catalog/preview-types";
import type { SearchOption } from "./suggestions";

export function buildSearchOptions(perfumes: PerfumePreview[]): SearchOption[] {
  const notes = new Set(perfumes.flatMap((profile) => profile.notes.map((note) => note.name)));

  return [
    ...Object.entries(occasions).map(([value, label]) => ({
      field: "occasion" as const,
      label,
      value,
    })),
    ...Object.entries(families).map(([value, label]) => ({
      field: "family" as const,
      label,
      value,
    })),
    ...Object.entries(concentrations).map(([value, label]) => ({
      field: "concentration" as const,
      label,
      value,
    })),
    ...Array.from(notes, (label) => ({ field: "note" as const, label, value: label })),
    ...perfumes.map(({ name, slug }) => ({ field: "q" as const, label: name, value: slug })),
  ];
}
