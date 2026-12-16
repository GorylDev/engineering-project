import Link from "next/link";

export default function NotFoundPage() {
  return (
    <main id="tresc" tabIndex={-1} className="shell message-page">
      <p className="eyebrow">404</p>
      <h1>Nie znaleźliśmy tej strony</h1>
      <p>Sprawdź adres lub wróć do strony głównej.</p>
      <Link href="/" className="button button-primary">
        Wróć na stronę główną
      </Link>
    </main>
  );
}
