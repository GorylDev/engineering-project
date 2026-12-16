"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

export function SiteNav() {
  const path = usePathname();

  return (
    <nav aria-label="Menu główne" className="site-nav">
      <Link href="/szukaj" aria-current={path === "/szukaj" ? "page" : undefined}>
        Katalog
      </Link>
      <Link href="/przewodnik" aria-current={path === "/przewodnik" ? "page" : undefined}>
        Przewodnik
      </Link>
      <Link
        href="/wybor"
        aria-current={path === "/wybor" ? "page" : undefined}
        className="nav-wizard"
      >
        Pomóż mi wybrać <span aria-hidden="true">↗</span>
      </Link>
    </nav>
  );
}
