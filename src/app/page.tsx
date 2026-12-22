import Image from "next/image";
import Link from "next/link";
import { BriefcaseBusiness, CalendarDays, Moon, Sun, ArrowUpRight } from "lucide-react";
import { StoreSection } from "@/components/store";
import heroImage from "../../public/olfunara-flakon.webp";
import { publicPageMetadata, siteDescription, siteTitle } from "@/config/site";
import { getCatalog } from "@/modules/catalog/server/queries";
import { occasions } from "@/modules/catalog/preview-types";
import { PerfumeCard } from "@/modules/catalog/ui/perfume-card";
import { FeaturedPerfumes } from "@/modules/catalog/ui/featured-perfumes";
import { HeroViewer } from "@/modules/catalog/ui/hero-viewer";
import { OccasionLink } from "@/modules/search/ui/occasion-link";
import { SearchBox } from "@/modules/search/ui/search-box";

export const metadata = {
  ...publicPageMetadata("/", siteTitle, siteDescription),
  title: { absolute: siteTitle },
};

const occasionCards = [
  { value: "everyday", Icon: CalendarDays, description: "Od kawy po spacer" },
  { value: "work", Icon: BriefcaseBusiness, description: "Do biura i na spotkania" },
  { value: "evening", Icon: Moon, description: "Na kolację i wyjście" },
  { value: "outdoors", Icon: Sun, description: "Gdy liczy się lekkość" },
] as const;

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const previewPerfumes = await getCatalog();
  return (
    <main id="tresc" tabIndex={-1} className="shell">
      <section className="hero" aria-labelledby="hero-title">
        <div className="hero-copy">
          <p className="eyebrow">Odkrywanie perfum</p>
          <h1 id="hero-title">
            Znajdź <span>swój zapach.</span>
          </h1>
          <p className="hero-description">
            Wpisz ulubioną nutę lub wybierz okazję. Odkrywaj perfumy w katalogu demonstracyjnym.
          </p>
          <SearchBox />
          <div className="hero-actions">
            <Link href="/szukaj" className="text-link">
              Wyszukiwanie zaawansowane <span aria-hidden="true">→</span>
            </Link>
          </div>
        </div>
        <HeroViewer>
          <Image
            src={heroImage}
            alt=""
            sizes="(min-width: 1280px) 560px, (min-width: 800px) 44vw, 94vw"
            preload
          />
        </HeroViewer>
      </section>

      <section id="odkrywaj" className="home-section" aria-labelledby="occasions-title">
        <div className="section-heading">
          <h2 id="occasions-title">Na jaką okazję?</h2>
          <Link href="/wybor" className="text-link">
            Pomóż mi wybrać <span aria-hidden="true">↗</span>
          </Link>
        </div>
        <ul className="occasion-grid">
          {occasionCards.map(({ value, Icon, description }) => (
            <li key={value}>
              <OccasionLink occasion={value}>
                <span className="occasion-icon" aria-hidden="true">
                  <Icon size={31} strokeWidth={1.8} />
                </span>
                <span>
                  <strong>{occasions[value]}</strong>
                  <small>{description}</small>
                </span>
                <ArrowUpRight size={19} className="occasion-arrow" aria-hidden="true" />
              </OccasionLink>
            </li>
          ))}
        </ul>
      </section>

      <section className="home-section" aria-labelledby="examples-title">
        <div className="section-heading">
          <div>
            <p className="eyebrow">Katalog demonstracyjny</p>
            <h2 id="examples-title">Poznaj różne kompozycje</h2>
            <p>
              {previewPerfumes.length
                ? `Liczba fikcyjnych kompozycji w katalogu: ${previewPerfumes.length}`
                : "Katalog jest jeszcze pusty."}
            </p>
          </div>
          <Link href="/szukaj" className="button button-outline">
            Otwórz katalog <span aria-hidden="true">→</span>
          </Link>
        </div>
        <FeaturedPerfumes
          cards={previewPerfumes.slice(0, 12).map((perfume) => (
            <PerfumeCard key={perfume.slug} perfume={perfume} />
          ))}
        />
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
      <StoreSection />
    </main>
  );
}
