"use client";

import Form from "next/form";
import Link from "next/link";
import { motion, useReducedMotion } from "motion/react";
import { useId, useRef, useState } from "react";
import { ActionButton } from "@/components/motion-ui";
import { concentrations, families, occasions } from "@/modules/catalog/preview-types";
import { readPreviewFilters, type PreviewFilters } from "../preview-search";
import type { SearchOption } from "../suggestions";
import { rememberFilters } from "./filter-history";
import { SearchInput } from "./search-input";

const selects = [
  { name: "family", label: "Rodzina zapachowa", options: families },
  { name: "occasion", label: "Okazja", options: occasions },
  { name: "concentration", label: "Koncentracja", options: concentrations },
] as const;

function FilterForm({
  filters,
  options,
  onSubmit,
}: {
  filters: PreviewFilters;
  options: SearchOption[];
  onSubmit?: () => void;
}) {
  const prefix = useId();

  return (
    <Form
      action="/szukaj"
      className="filter-form"
      onSubmit={(event) => {
        const selected = readPreviewFilters(Object.fromEntries(new FormData(event.currentTarget)));
        rememberFilters(
          selected,
          options.filter((item) => item.field === "note").map((item) => item.label),
        );
        onSubmit?.();
      }}
    >
      <div>
        <label htmlFor={`${prefix}-q`}>Nazwa perfum, nuta lub okazja</label>
        <SearchInput
          id={`${prefix}-q`}
          name="q"
          options={options}
          initialValue={filters.q}
          onApply={onSubmit}
        />
      </div>
      {selects.map(({ name, label, options }) => (
        <label htmlFor={`${prefix}-${name}`} key={name}>
          {label}
          <select id={`${prefix}-${name}`} name={name} defaultValue={filters[name]}>
            <option value="">Dowolna</option>
            {Object.entries(options).map(([value, text]) => (
              <option key={value} value={value}>
                {text}
              </option>
            ))}
          </select>
        </label>
      ))}
      <div>
        <label htmlFor={`${prefix}-note`}>Wymagana nuta</label>
        <SearchInput
          id={`${prefix}-note`}
          name="note"
          options={options}
          initialValue={filters.note}
          placeholder="np. wanilia"
        />
      </div>
      <div>
        <label htmlFor={`${prefix}-exclude`}>Wykluczona nuta</label>
        <SearchInput
          id={`${prefix}-exclude`}
          name="exclude"
          options={options}
          initialValue={filters.exclude}
          placeholder="np. piżmo"
        />
      </div>
      <div className="filter-actions">
        <ActionButton type="submit" className="button button-primary">
          Zastosuj filtry
        </ActionButton>
        {Object.values(filters).some(Boolean) && (
          <Link href="/szukaj" className="text-link" onClick={() => onSubmit?.()}>
            Wyczyść filtry
          </Link>
        )}
      </div>
    </Form>
  );
}

export function PreviewFiltersPanel({
  filters,
  options,
  activeCount,
}: {
  filters: PreviewFilters;
  options: SearchOption[];
  activeCount: number;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const close = useRef<HTMLButtonElement>(null);
  const titleId = useId();
  const [isOpen, setIsOpen] = useState(false);
  const reducedMotion = useReducedMotion();

  return (
    <>
      <aside className="filters-sidebar" aria-label="Filtry wyszukiwania">
        <h2>Filtry</h2>
        <FilterForm filters={filters} options={options} />
      </aside>
      <div className="filters-mobile">
        <ActionButton
          className="button button-outline filters-trigger"
          aria-haspopup="dialog"
          aria-label={`Filtry ${activeCount} – liczba aktywnych warunków`}
          onClick={() => {
            dialog.current?.showModal();
            setIsOpen(true);
            close.current?.focus();
          }}
        >
          Filtry{" "}
          <span className="count" aria-hidden="true">
            {activeCount}
          </span>
        </ActionButton>
        <dialog
          ref={dialog}
          className="filters-dialog"
          aria-labelledby={titleId}
          onClose={() => setIsOpen(false)}
        >
          <motion.div
            className="filters-dialog-body"
            initial={false}
            animate={
              isOpen && !reducedMotion ? { opacity: [0.85, 1], y: [8, 0] } : { opacity: 1, y: 0 }
            }
            transition={{ duration: 0.2, ease: "easeOut" }}
          >
            <div className="dialog-header">
              <h2 id={titleId}>Filtry</h2>
              <button
                ref={close}
                className="button button-outline"
                onClick={() => dialog.current?.close()}
              >
                Zamknij
              </button>
            </div>
            <p className="filters-count">Aktywne warunki: {activeCount}</p>
            <FilterForm
              filters={filters}
              options={options}
              onSubmit={() => dialog.current?.close()}
            />
          </motion.div>
        </dialog>
      </div>
    </>
  );
}
