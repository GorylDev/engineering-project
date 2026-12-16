import Link from "next/link";
import { publicPageMetadata } from "@/config/site";

const title = "Przewodnik po perfumach";
const description =
  "Dowiedz się, jak czytać nuty otwarcia, serca i bazy, czym różnią się rodziny zapachowe oraz co oznaczają skróty EDT i EDP.";

export const metadata = publicPageMetadata("/przewodnik", title, description);

export default function GuidePage() {
  return (
    <main id="tresc" tabIndex={-1} className="shell inner-page">
      <header className="page-heading guide-heading">
        <h1>{title}</h1>
        <p className="page-intro">
          Trzy rzeczy, które warto sprawdzić w opisie zapachu przed wyborem próbki.
        </p>
      </header>
      <div className="guide-content">
        <nav aria-label="Spis treści przewodnika">
          <a className="text-link" href="#nuty">
            Nuty
          </a>
          <a className="text-link" href="#rodziny">
            Rodziny zapachowe
          </a>
          <a className="text-link" href="#koncentracje">
            Koncentracje
          </a>
        </nav>
        <div>
          <section id="nuty" className="guide-card">
            <h2>Nuty otwarcia, serca i bazy</h2>
            <p>
              Nuty opisują wrażenia, które można wyczuć w kompozycji. Bergamotka w otwarciu nadaje
              zwykle cytrusowy charakter pierwszym chwilom. Nuty serca stają się wyraźniejsze po
              otwarciu, a bazę czuć zwykle najdłużej. Sprawdź zapach po kilku godzinach, zanim
              ocenisz próbkę.
            </p>
          </section>
          <section id="rodziny" className="guide-card">
            <h2>Rodziny zapachowe</h2>
            <p>
              Rodzina opisuje ogólny charakter kompozycji. Świeże zapachy często kojarzą się z
              cytrusami i zielenią, kwiatowe z jaśminem lub piwonią, drzewne z cedrem lub
              sandałowcem, a ambrowe z ciepłymi przyprawami i żywicami.
            </p>
            <p>
              W katalogu znajdziesz też kompozycje cytrusowe z limonką lub grejpfrutem, wodne z
              nutami morskimi, korzenne z imbirem lub cynamonem oraz gourmand, które przypominają
              słodycze, kawę i desery.
            </p>
          </section>
          <section id="koncentracje" className="guide-card">
            <h2>EDT i EDP</h2>
            <p>
              EDT to woda toaletowa, a EDP to woda perfumowana. EDP zwykle ma większy udział
              substancji zapachowych. O trwałości decydują także skład kompozycji i to, jak rozwija
              się ona na skórze.
            </p>
            <p>W filtrach EDC oznacza wodę kolońską, a Parfum oznacza ekstrakt perfum.</p>
          </section>
          <Link href="/szukaj" className="button button-primary">
            Wypróbuj filtry w katalogu <span aria-hidden="true">→</span>
          </Link>
        </div>
      </div>
    </main>
  );
}
