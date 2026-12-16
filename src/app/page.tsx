import Image from "next/image";
import Link from "next/link";
import heroImage from "../../public/olfunara-flakon.webp";
import { publicPageMetadata, siteDescription, siteTitle } from "@/config/site";
import { previewPerfumes } from "@/modules/catalog/demo/preview-perfumes";
import { occasions } from "@/modules/catalog/preview-types";
import { PerfumeCard } from "@/modules/catalog/ui/perfume-card";
import { previewSearchHref } from "@/modules/search/preview-search";
import { SearchBox } from "@/modules/search/ui/search-box";

export const metadata = {
  ...publicPageMetadata("/", siteTitle, siteDescription),
  title: { absolute: siteTitle },
};

const occasionCards = [
  { value: "everyday", symbol: "✳", description: "Od kawy po spacer" },
  { value: "work", symbol: "◇", description: "Do wspólnej przestrzeni" },
  { value: "evening", symbol: "☾", description: "Na kolację i wyjście" },
  { value: "outdoors", symbol: "☀", description: "Gdy przydaje się lekkość" },
] as const;

export default function HomePage() {
  return (
    <main id="tresc" tabIndex={-1} className="shell">
      <section className="hero" aria-labelledby="hero-title">
        <div className="hero-copy">
          <p className="eyebrow">Odkrywanie perfum</p>
          <h1 id="hero-title">
            Znajdź <span>swój zapach.</span>
          </h1>
          <p className="hero-description">
            Masz ulubioną nutę lub okazję na myśli? Przeszukaj przykładowe kompozycje i zobacz, co
            do Ciebie pasuje.
          </p>
          <SearchBox />
          <div className="hero-actions">
            <Link href="/szukaj" className="text-link">
              Wyszukiwanie zaawansowane <span aria-hidden="true">→</span>
            </Link>
          </div>
        </div>
        <div className="hero-image">
          <Image
            src={heroImage}
            alt=""
            sizes="(min-width: 1280px) 560px, (min-width: 800px) 44vw, 94vw"
            preload
          />
        </div>
      </section>

      <section id="odkrywaj" className="home-section" aria-labelledby="occasions-title">
        <div className="section-heading">
          <h2 id="occasions-title">Na jaką okazję?</h2>
          <Link href="/wybor" className="text-link">
            Pomóż mi wybrać <span aria-hidden="true">↗</span>
          </Link>
        </div>
        <ul className="occasion-grid">
          {occasionCards.map(({ value, symbol, description }) => (
            <li key={value}>
              <Link className="occasion-card" href={previewSearchHref({ occasion: value })}>
                <span className="occasion-icon" aria-hidden="true">
                  {symbol}
                </span>
                <span>
                  <strong>{occasions[value]}</strong>
                  <small>{description}</small>
                </span>
                <span className="occasion-arrow" aria-hidden="true">
                  →
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <section className="home-section" aria-labelledby="examples-title">
        <div className="section-heading">
          <div>
            <p className="eyebrow">Katalog demonstracyjny</p>
            <h2 id="examples-title">Poznaj różne kompozycje</h2>
            <p>Cztery fikcyjne profile do wypróbowania katalogu.</p>
          </div>
          <Link href="/szukaj" className="button button-outline">
            Otwórz katalog <span aria-hidden="true">→</span>
          </Link>
        </div>
        <div className="perfume-grid">
          {previewPerfumes.map((perfume) => (
            <PerfumeCard key={perfume.slug} perfume={perfume} />
          ))}
        </div>
      </section>

      <div className="home-resources">
        <section id="przewodnik" className="resource-card" aria-labelledby="guide-title">
          <h2 id="guide-title">Jak czytać opis perfum?</h2>
          <p>
            Sprawdź, jak rozpoznać rodzinę zapachu, odczytać piramidę nut i odróżnić EDT od EDP.
          </p>
          <Link href="/przewodnik" className="text-link">
            Przeczytaj przewodnik <span aria-hidden="true">↗</span>
          </Link>
        </section>
        <section
          id="oferty"
          className="resource-card resource-offers"
          aria-labelledby="offers-title"
        >
          <h2 id="offers-title">Gdzie kupić?</h2>
          <p>
            Planowane porównanie pokaże ceny z dostawą dla tej samej pojemności i koncentracji.
            Oferta Olfunary będzie wyraźnie oznaczona.
          </p>
          <p>Wersja demonstracyjna nie zawiera ofert sprzedaży.</p>
        </section>
      </div>
    </main>
  );
}
