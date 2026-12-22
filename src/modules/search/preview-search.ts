import { concentrations, families, occasions, type PerfumePreview } from "../catalog/preview-types";

export const filterKeys = ["q", "family", "occasion", "concentration", "note", "exclude"] as const;

export type PreviewFilters = {
  q: string;
  family: keyof typeof families | "";
  occasion: keyof typeof occasions | "";
  concentration: keyof typeof concentrations | "";
  note: string;
  exclude: string;
};
type RawFilters = Record<string, unknown>;

const textLimit = 80;

function readText(value: RawFilters[string]) {
  return typeof value === "string" ? value.trim().slice(0, textLimit) : "";
}

function readOption<Key extends string>(value: RawFilters[string], options: Record<Key, string>) {
  return typeof value === "string" && Object.hasOwn(options, value) ? (value as Key) : "";
}

export function readPreviewFilters(params: RawFilters): PreviewFilters {
  return {
    q: readText(params.q),
    family: readOption(params.family, families),
    occasion: readOption(params.occasion, occasions),
    concentration: readOption(params.concentration, concentrations),
    note: readText(params.note),
    exclude: readText(params.exclude),
  };
}

export function previewSearchHref(filters: Partial<PreviewFilters> = {}, page = 1) {
  const params = new URLSearchParams();
  for (const key of filterKeys) {
    if (filters[key]) params.set(key, filters[key]);
  }
  if (page > 1) params.set("page", String(page));
  return params.size ? `/szukaj?${params}` : "/szukaj";
}

export function normalize(value: string) {
  return value.toLocaleLowerCase("pl").normalize("NFD").replace(/\p{M}/gu, "").replaceAll("ł", "l");
}

export function filterPerfumePreviews(perfumes: PerfumePreview[], filters: PreviewFilters) {
  const query = normalize(filters.q).split(/\s+/).filter(Boolean);
  const note = normalize(filters.note);
  const exclude = normalize(filters.exclude);

  return perfumes.filter((perfume) => {
    const rawNotes = perfume.notes.map((entry) => entry.name);
    const notes = rawNotes.map(normalize);
    const searchable = normalize(
      [
        perfume.name,
        families[perfume.family],
        concentrations[perfume.concentration],
        ...perfume.occasions.map((key) => occasions[key]),
        ...rawNotes,
      ].join(" "),
    );

    return (
      (!filters.family || perfume.family === filters.family) &&
      (!filters.occasion || perfume.occasions.some((occasion) => occasion === filters.occasion)) &&
      (!filters.concentration || perfume.concentration === filters.concentration) &&
      query.every((word) => searchable.includes(word)) &&
      (!note || notes.some((entry) => entry.includes(note))) &&
      (!exclude || (perfume.notesComplete && !notes.some((entry) => entry.includes(exclude))))
    );
  });
}

export function resultsPage(perfumes: PerfumePreview[], page: RawFilters[string]) {
  const size = 12;
  const count = Math.max(1, Math.ceil(perfumes.length / size));
  const requested = typeof page === "string" && /^\d+$/.test(page) ? Number(page) : 1;
  const current = Math.max(1, Math.min(requested, count));
  return { current, count, items: perfumes.slice((current - 1) * size, current * size) };
}
