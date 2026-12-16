import { concentrations, families, occasions } from "@/modules/catalog/preview-types";
import type { FilterCounts } from "../suggestions";

const storageKey = "olfunara.filters.v1";
const groups = { occasion: occasions, family: families, concentration: concentrations };

export function readCounts(): FilterCounts {
  try {
    const stored: unknown = JSON.parse(localStorage.getItem(storageKey) ?? "{}");
    if (!stored || typeof stored !== "object") return {};
    return Object.fromEntries(
      Object.entries(stored).filter(([, count]) => Number.isSafeInteger(count) && count > 0),
    );
  } catch {
    return {};
  }
}

export function rememberFilters(filters: Record<string, string>, knownNotes: string[] = []) {
  const counts = readCounts();
  for (const [field, value] of Object.entries(filters)) {
    if (!value) continue;
    if (
      field === "note"
        ? !knownNotes.includes(value)
        : !Object.hasOwn(groups, field) ||
          !Object.hasOwn(groups[field as keyof typeof groups], value)
    )
      continue;
    const key = `${field}:${value}`;
    counts[key] = (counts[key] ?? 0) + 1;
  }
  try {
    localStorage.setItem(storageKey, JSON.stringify(counts));
  } catch {
    return;
  }
}
