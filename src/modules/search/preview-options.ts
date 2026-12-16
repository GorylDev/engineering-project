import "server-only";
import { previewPerfumes } from "../catalog/demo/preview-perfumes";
import { concentrations, families, occasions } from "../catalog/preview-types";
import type { SearchOption } from "./suggestions";

const notes = new Set(previewPerfumes.flatMap(({ notes }) => Object.values(notes)));

export const searchOptions: SearchOption[] = [
  ...Object.entries(occasions).map(([value, label]) => ({
    field: "occasion" as const,
    label,
    value,
  })),
  ...Object.entries(families).map(([value, label]) => ({ field: "family" as const, label, value })),
  ...Object.entries(concentrations).map(([value, label]) => ({
    field: "concentration" as const,
    label,
    value,
  })),
  ...Array.from(notes, (label) => ({ field: "note" as const, label, value: label })),
  ...previewPerfumes.map(({ name, slug }) => ({ field: "q" as const, label: name, value: slug })),
];
