import Link from "next/link";
import { concentrations, families, occasions, type PerfumePreview } from "../preview-types";
import { PerfumeArtwork } from "./perfume-card";
import { HeroViewer } from "./hero-viewer";
import { previewSearchHref } from "@/modules/search/preview-search";

const phases = [
  ["OPENING", "Otwarcie"],
  ["HEART", "Serce"],
  ["BASE", "Baza"],
  [null, "Bez określonej fazy"],
] as const;

export function PerfumeDetails({
  perfume,
  familyHref,
}: {
  perfume: PerfumePreview;
  familyHref: string;
}) {
  return (
    <>
      <section className="perfume-details" aria-labelledby="perfume-title">
        <HeroViewer perfume={{ family: perfume.family, name: perfume.name }}>
          <PerfumeArtwork family={perfume.family} />
        </HeroViewer>
        <div className="detail-summary">
          <p className="eyebrow">Profil demonstracyjny</p>
          <h1 id="perfume-title">{perfume.name}</h1>
          <p className="page-intro">{perfume.description}</p>
          <dl className="perfume-facts">
            <div>
              <dt>Rodzina</dt>
              <dd>{families[perfume.family]}</dd>
            </div>
            <div>
              <dt>Koncentracja</dt>
              <dd>{concentrations[perfume.concentration]}</dd>
            </div>
            <div>
              <dt>Okazje</dt>
              <dd>
                {perfume.occasions.map((occasion) => occasions[occasion]).join(", ") ||
                  "Brak danych"}
              </dd>
            </div>
          </dl>
          <Link className="text-link" href={familyHref}>
            Zobacz tę rodzinę w katalogu <span aria-hidden="true">→</span>
          </Link>
        </div>
      </section>
      <section className="home-section" aria-labelledby="notes-title">
        <div className="section-heading">
          <h2 id="notes-title">Jak rozwija się zapach</h2>
        </div>
        {!perfume.notesComplete && <p>Opis nut jest niepełny.</p>}
        <dl className="guide-grid detail-notes">
          {phases.map(([phase, label]) => {
            const notes = perfume.notes.filter((entry) => entry.phase === phase);
            if (!notes.length) return null;
            return (
              <div key={label} className="guide-card">
                <dt>{label}</dt>
                {notes.map(({ name }) => (
                  <dd key={name}>
                    <Link className="text-link" href={previewSearchHref({ note: name })}>
                      {name}
                    </Link>
                  </dd>
                ))}
              </div>
            );
          })}
        </dl>
      </section>
      <section className="home-section detail-offers" aria-labelledby="detail-offers-title">
        <div>
          <h2 id="detail-offers-title">Gdzie kupić?</h2>
          <p>Ten profil jest fikcyjny, dlatego nie ma powiązanych ofert.</p>
        </div>
        <Link className="text-link" href="/#oferty">
          Jak będzie działać porównanie? <span aria-hidden="true">→</span>
        </Link>
      </section>
    </>
  );
}
