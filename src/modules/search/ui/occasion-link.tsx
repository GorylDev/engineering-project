"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import type { occasions } from "@/modules/catalog/preview-types";
import { previewSearchHref } from "../preview-search";
import { rememberFilters } from "./filter-history";

export function OccasionLink({
  occasion,
  children,
}: {
  occasion: keyof typeof occasions;
  children: ReactNode;
}) {
  return (
    <Link
      className="occasion-card"
      href={previewSearchHref({ occasion })}
      onClick={() => rememberFilters({ occasion })}
    >
      {children}
    </Link>
  );
}
