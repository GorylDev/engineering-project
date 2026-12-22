import { describe, expect, it } from "vitest";
import { toPreview } from "@/modules/catalog/demo/preview";
import { demoPerfumes } from "@/modules/catalog/demo/preview-perfumes";
import { concentrations, families, occasions } from "@/modules/catalog/preview-types";
import { buildSearchOptions } from "@/modules/search/preview-options";
import {
  filterPerfumePreviews,
  readPreviewFilters,
  resultsPage,
} from "@/modules/search/preview-search";
import { suggest } from "@/modules/search/suggestions";

const previewPerfumes = demoPerfumes.map(toPreview);
const searchOptions = buildSearchOptions(previewPerfumes);

describe("katalog demonstracyjny", () => {
  it("każdy profil ma unikatowy adres, nazwę oraz trzy różne nuty", () => {
    expect(new Set(previewPerfumes.map(({ slug }) => slug)).size).toBe(previewPerfumes.length);
    expect(new Set(previewPerfumes.map(({ name }) => name)).size).toBe(previewPerfumes.length);
    for (const perfume of previewPerfumes) {
      expect(perfume.slug).toMatch(/^[a-z0-9]+(-[a-z0-9]+)*$/);
      expect(new Set(perfume.notes.map((note) => note.name)).size).toBe(3);
      expect(perfume.occasions.length).toBeGreaterThan(0);
    }
  });
  it("każdy filtr ma wyniki i działa także jako zapytanie tekstowe", () => {
    for (const [field, group] of Object.entries({
      occasion: occasions,
      family: families,
      concentration: concentrations,
    })) {
      for (const [value, label] of Object.entries(group)) {
        const matches = filterPerfumePreviews(
          previewPerfumes,
          readPreviewFilters({ [field]: value }),
        );
        expect(matches.length).toBeGreaterThan(0);
        const textMatches = filterPerfumePreviews(
          previewPerfumes,
          readPreviewFilters({ q: label }),
        );
        expect(textMatches).toEqual(expect.arrayContaining(matches));
      }
    }
  });
  it("łączy warunki i wykluczenia bez znaków diakrytycznych", () => {
    const filters = readPreviewFilters({ occasion: "work", note: "bergamotka", exclude: "PIZMO" });
    expect(filterPerfumePreviews(previewPerfumes, filters).map((item) => item.name)).toEqual([
      "Zielnik",
    ]);
    expect(filterPerfumePreviews(previewPerfumes, { ...filters, exclude: "bergamotka" })).toEqual(
      [],
    );
  });
  it("brak danych nie potwierdza wykluczenia", () => {
    const incomplete = previewPerfumes.map((profile) => ({ ...profile, notesComplete: false }));
    expect(filterPerfumePreviews(incomplete, readPreviewFilters({ exclude: "cedr" }))).toEqual([]);
  });
  it("pomija nieznane wartości i powtórzone parametry URL", () => {
    expect(
      readPreviewFilters({
        q: ["a", "b"],
        occasion: "toString",
        family: "unknown",
        note: "x".repeat(90),
      }),
    ).toEqual({
      q: "",
      occasion: "",
      family: "",
      concentration: "",
      note: "x".repeat(80),
      exclude: "",
    });
  });
  it("strony obejmują cały katalog, a błędne numery są ograniczone", () => {
    expect(resultsPage(previewPerfumes, "-1").current).toBe(1);
    expect(resultsPage(previewPerfumes, "999").current).toBe(4);
    expect(
      [1, 2, 3, 4].flatMap((page) => resultsPage(previewPerfumes, String(page)).items),
    ).toEqual(previewPerfumes);
  });
});

describe("podpowiedzi", () => {
  it("oddziela filtry startowe od rzeczywiście użytych", () => {
    expect(suggest(searchOptions, "", {}).frequent).toBe(0);
    const popular = suggest(searchOptions, "", {
      "occasion:work": 4,
      "family:spicy": 6,
      unknown: 7,
    });
    expect(popular.frequent).toBe(2);
    expect(popular.items.slice(0, 2).map((item) => item.label)).toEqual(["Korzenna", "Do pracy"]);
    expect(new Set(popular.items).size).toBe(popular.items.length);
  });
  it("rozpoznaje prefiksy kolejnych słów, skróty i polskie litery", () => {
    for (const [prefix, label] of [
      ["piz", "Białe piżmo"],
      ["na cie", "Na ciepłe dni"],
      ["swit", "Zielony świt"],
      ["edp", concentrations.edp],
      ["zlo go", "Złota godzina"],
    ] as const) {
      expect(suggest(searchOptions, prefix, {}).items.map((item) => item.label)).toContain(label);
    }
    expect(suggest(searchOptions, "xyz", {}).items).toHaveLength(0);
  });
  it("nie miesza nazw perfum z wymaganymi i wykluczanymi nutami", () => {
    expect(suggest(searchOptions, "ced", {}, true).items.map((item) => item.label)).toEqual([
      "Cedr",
    ]);
    const notes = searchOptions.filter((item) => item.field === "note");
    expect(new Set(notes.map((note) => note.value)).size).toEqual(notes.length);
  });
});
