"use client";

export default function ErrorPage({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <main id="tresc" tabIndex={-1} className="shell message-page">
      <h1>Nie możemy teraz wczytać katalogu</h1>
      <p>Spróbuj ponownie za chwilę. Jeśli problem się powtarza, wróć do nas później.</p>
      <button type="button" onClick={reset} className="button button-primary">
        Spróbuj ponownie
      </button>
    </main>
  );
}
