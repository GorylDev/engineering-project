import type { Metadata } from "next";
import Link from "next/link";
import { ViewTransition } from "@/components/motion-ui";
import { privatePageRobots } from "@/config/site";
import { getCatalog } from "@/modules/catalog/server/queries";
import { families, occasions } from "@/modules/catalog/preview-types";
import { PerfumeCard } from "@/modules/catalog/ui/perfume-card";
import {
  filterKeys,
  filterPerfumePreviews,
  previewSearchHref,
  readPreviewFilters,
  resultsPage,
  type PreviewFilters,
} from "@/modules/search/preview-search";
import { PreviewFiltersPanel } from "@/modules/search/ui/preview-filters";
import { buildSearchOptions } from "@/modules/search/preview-options";

export const metadata: Metadata = {
  title: "Wyszukiwanie zaawansowane",
  description:
    "Przefiltruj katalog demonstracyjny według nazwy, nut, rodziny zapachowej, okazji i koncentracji.",
  robots: privatePageRobots,
};

function getFilterLabels(filters: PreviewFilters): Record<keyof PreviewFilters, string> {
  return {
    q: `Szukano: ${filters.q}`,
    family: filters.family ? families[filters.family] : "",
    occasion: filters.occasion ? occasions[filters.occasion] : "",
    concentration: filters.concentration.toUpperCase(),
    note: `Z nutą: ${filters.note}`,
    exclude: `Bez nuty: ${filters.exclude}`,
  };
}

export default async function SearchPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = await searchParams;
  const filters = readPreviewFilters(params);
  const previewPerfumes = await getCatalog();
  const searchOptions = buildSearchOptions(previewPerfumes);
  const perfumes = filterPerfumePreviews(previewPerfumes, filters);
  const page = resultsPage(perfumes, params.page);
  const labels = getFilterLabels(filters);
  const active = filterKeys.filter((key) => filters[key]);
  const queryKey = previewSearchHref(filters, page.current);

  return (
    <main id="tresc" tabIndex={-1} className="shell inner-page">
      <header className="page-heading">
        <p className="eyebrow">Katalog demonstracyjny</p>
        <h1>Wyszukiwanie zaawansowane</h1>
        <p className="page-intro">
          Zawęź przykładowe kompozycje według nut, okazji i rodziny zapachowej.
        </p>
      </header>
      <div className="search-layout">
        <PreviewFiltersPanel
          key={queryKey}
          filters={filters}
          activeCount={active.length}
          options={searchOptions}
        />
        <section className="search-results" aria-labelledby="results-title">
          <div className="results-heading">
            <h2 id="results-title">Wyniki</h2>
            <p role="status">Liczba wyników: {perfumes.length}</p>
          </div>
          {active.length > 0 && (
            <ul className="filter-chips" aria-label="Aktywne warunki">
              {active.map((key) => (
                <li key={key}>
                  <Link
                    href={previewSearchHref({ ...filters, [key]: "" })}
                    aria-label={`Usuń warunek ${labels[key]}`}
                  >
                    {labels[key]} <span aria-hidden="true">×</span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
          <ViewTransition key={queryKey}>
            {perfumes.length > 0 ? (
              <div className="perfume-grid results-grid">
                {page.items.map((perfume) => (
                  <PerfumeCard key={perfume.slug} perfume={perfume} />
                ))}
              </div>
            ) : (
              <div className="empty-state">
                <h3>Brak pasujących zapachów</h3>
                <p>Sprawdź pisownię albo usuń jeden z aktywnych warunków.</p>
                <Link href="/szukaj" className="text-link">
                  Wyczyść wszystkie filtry <span aria-hidden="true">→</span>
                </Link>
              </div>
            )}
          </ViewTransition>
          {page.count > 1 && (
            <nav className="pagination" aria-label="Strony wyników">
              {Array.from({ length: page.count }, (_, index) => (
                <Link
                  key={index}
                  href={previewSearchHref(filters, index + 1) + "#results-title"}
                  aria-label={`Strona ${index + 1}`}
                  aria-current={page.current === index + 1 ? "page" : undefined}
                >
                  {index + 1}
                </Link>
              ))}
            </nav>
          )}
        </section>
      </div>
    </main>
  );
}
