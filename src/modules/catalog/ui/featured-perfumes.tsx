"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import { useState, type ReactNode } from "react";
import { ActionButton, ViewTransition } from "@/components/motion-ui";

export function FeaturedPerfumes({ cards }: { cards: ReactNode[] }) {
  const [page, setPage] = useState(0);
  const pages = Math.ceil(cards.length / 4);
  if (!cards.length) return null;
  if (pages === 1) return <div className="perfume-grid">{cards}</div>;
  return (
    <>
      <ViewTransition key={page}>
        <div className="perfume-grid">{cards.slice(page * 4, page * 4 + 4)}</div>
      </ViewTransition>
      <div className="featured-actions">
        <ActionButton
          aria-label="Poprzednie zapachy"
          onClick={() => setPage((page + pages - 1) % pages)}
          className="button button-outline"
        >
          <ChevronLeft aria-hidden="true" size={20} />
        </ActionButton>
        <span aria-live="polite" aria-atomic="true">
          Zestaw {page + 1} z {pages}
        </span>
        <ActionButton
          aria-label="Kolejne zapachy"
          onClick={() => setPage((page + 1) % pages)}
          className="button button-outline"
        >
          <ChevronRight aria-hidden="true" size={20} />
        </ActionButton>
      </div>
    </>
  );
}
