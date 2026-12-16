"use client";

import "./globals.css";

export default function GlobalError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <html lang="pl">
      <body>
        <main className="shell message-page">
          <h1>Olfunara jest chwilowo niedostępna</h1>
          <p>Nie udało się wyświetlić strony. Spróbuj ponownie za chwilę.</p>
          <button type="button" onClick={reset} className="button button-primary">
            Spróbuj ponownie
          </button>
        </main>
      </body>
    </html>
  );
}
