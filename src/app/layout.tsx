import type { Metadata } from "next";
import type { ReactNode } from "react";
import Link from "next/link";
import { Brand } from "@/components/brand";
import { SiteNav } from "@/components/site-nav";
import { privatePageRobots, siteDescription, siteTitle, siteUrl } from "@/config/site";
import "@fontsource-variable/dm-sans";
import "@fontsource-variable/bricolage-grotesque";
import "./globals.css";

export const metadata: Metadata = {
  title: { default: siteTitle, template: "%s · Olfunara" },
  description: siteDescription,
  ...(siteUrl ? { metadataBase: siteUrl } : { robots: privatePageRobots }),
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="pl">
      <body className="min-h-screen font-sans antialiased">
        <a href="#tresc" className="skip-link">
          Przejdź do treści
        </a>
        <header className="site-header">
          <div className="shell header-inner">
            <Brand />
            <SiteNav />
          </div>
        </header>
        {children}
        <footer className="site-footer">
          <div className="shell footer-inner">
            <div>
              <Brand />
              <p>Katalog demonstracyjny</p>
            </div>
            <nav aria-label="Menu w stopce">
              <Link href="/szukaj">Katalog</Link>
              <Link href="/przewodnik">Przewodnik</Link>
              <Link href="/#oferty">Gdzie kupić</Link>
            </nav>
          </div>
        </footer>
      </body>
    </html>
  );
}
