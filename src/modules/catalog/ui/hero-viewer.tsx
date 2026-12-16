"use client";

import dynamic from "next/dynamic";
import { ImageIcon, Rotate3D } from "lucide-react";
import { useState, type ReactNode } from "react";
import type { PerfumePreview } from "../preview-types";

const BottleViewer = dynamic(() => import("./bottle-viewer"), {
  loading: () => <p className="viewer-loading">Ładowanie flakonu…</p>,
});

export function HeroViewer({
  children,
  perfume,
}: {
  children: ReactNode;
  perfume?: Pick<PerfumePreview, "name" | "family">;
}) {
  const [interactive, setInteractive] = useState(false);
  return (
    <div className={perfume ? "detail-viewer" : "hero-image"} data-interactive={interactive}>
      {children}
      <button type="button" className="viewer-toggle" onClick={() => setInteractive(!interactive)}>
        {interactive ? (
          <>
            <ImageIcon size={18} aria-hidden="true" />
            Wróć do podglądu
          </>
        ) : (
          <>
            <Rotate3D size={20} aria-hidden="true" />
            Flakon 3D
          </>
        )}
      </button>
      {interactive && (
        <BottleViewer name={perfume?.name ?? "Olfunara"} family={perfume?.family ?? "floral"} />
      )}
    </div>
  );
}
