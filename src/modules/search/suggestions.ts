import { normalize, type PreviewFilters } from "./preview-search";

export type SearchOption = {
  field: Exclude<keyof PreviewFilters, "exclude">;
  label: string;
  value: string;
};

export const optionTypes = {
  occasion: "Okazja",
  family: "Rodzina",
  concentration: "Koncentracja",
  note: "Nuta",
  q: "Perfumy",
};

export type FilterCounts = Record<string, number>;

export function suggest(
  options: SearchOption[],
  input: string,
  counts: FilterCounts,
  notesOnly = false,
) {
  const query = normalize(input.trim());
  const candidates = notesOnly ? options.filter(({ field }) => field === "note") : options;
  if (!query) {
    const frequency = ({ field, value }: SearchOption) => counts[`${field}:${value}`] ?? 0;
    const filters = candidates.filter((option) => option.field !== "q");
    const frequent = filters
      .filter((option) => frequency(option) > 0)
      .sort((a, b) => frequency(b) - frequency(a));
    const defaults = filters.filter((option) => !frequency(option));
    return {
      items: [...frequent, ...defaults].slice(0, 6),
      frequent: Math.min(frequent.length, 6),
    };
  }

  const words = query.split(/\s+/);
  const matches = candidates.flatMap((option) => {
    const label = normalize(option.label);
    const parts = label.split(/[^a-z0-9]+/);
    if (!words.every((word) => parts.some((part) => part.startsWith(word)))) return [];
    const rank = label === query ? 0 : label.startsWith(query) ? 1 : 2;
    return [{ option, rank }];
  });
  matches.sort((a, b) => a.rank - b.rank || a.option.label.localeCompare(b.option.label, "pl"));
  return { items: matches.slice(0, 8).map((match) => match.option), frequent: 0 };
}
