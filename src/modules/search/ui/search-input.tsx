"use client";

import { useRouter } from "next/navigation";
import { useId, useRef, useState, type KeyboardEvent } from "react";
import { Search, ArrowUpRight } from "lucide-react";
import { previewSearchHref, readPreviewFilters } from "../preview-search";
import { optionTypes, suggest, type FilterCounts, type SearchOption } from "../suggestions";
import { readCounts, rememberFilters } from "./filter-history";

type SearchInputProps = {
  id: string;
  name: "q" | "note" | "exclude";
  options: SearchOption[];
  initialValue?: string;
  placeholder?: string;
  onApply?: (() => void) | undefined;
  home?: boolean;
};

export function SearchInput({
  id,
  name,
  options,
  initialValue = "",
  placeholder,
  home,
  onApply,
}: SearchInputProps) {
  const router = useRouter();
  const listId = useId();
  const input = useRef<HTMLInputElement>(null);
  const menu = useRef<HTMLUListElement>(null);
  const [value, setValue] = useState(initialValue);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);
  const [counts, setCounts] = useState<FilterCounts>({});
  const { items, frequent } = open
    ? suggest(options, value, counts, name !== "q")
    : { items: [], frequent: 0 };
  const expanded = open && items.length > 0;
  const heading = value.trim()
    ? "Podpowiedzi"
    : name === "q"
      ? "Szybkie filtry"
      : "Proponowane nuty";

  function show() {
    setCounts(readCounts());
    if (menu.current) menu.current.scrollTop = 0;
    setOpen(true);
    setActive(-1);
  }

  function dismiss() {
    setOpen(false);
    setActive(-1);
  }

  function select({ field, value: optionValue, label }: SearchOption) {
    dismiss();
    if (name !== "q") {
      setValue(label);
      return;
    }
    if (home && field === "q") {
      router.push(`/perfumy/${optionValue}`);
      return;
    }
    const form = input.current?.form;
    if (!form) return;
    const filters = readPreviewFilters({
      ...Object.fromEntries(new FormData(form)),
      q: "",
      [field]: field === "q" ? label : optionValue,
    });
    rememberFilters({ [field]: optionValue }, field === "note" ? [label] : []);
    setValue(filters.q);
    onApply?.();
    router.push(previewSearchHref(filters));
  }

  function handleKeys(event: KeyboardEvent<HTMLInputElement>) {
    if (event.nativeEvent.isComposing) return;
    if (event.key === "Escape" && open) {
      event.preventDefault();
      event.stopPropagation();
      dismiss();
    } else if (event.key === "Enter" && items[active]) {
      event.preventDefault();
      select(items[active]);
    } else if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();
      if (!open) return show();
      if (!items.length) return;
      const next =
        event.key === "ArrowDown"
          ? (active + 1) % items.length
          : active <= 0
            ? items.length - 1
            : active - 1;
      setActive(next);
      document.getElementById(`${listId}-${next}`)?.scrollIntoView({ block: "nearest" });
    }
  }

  return (
    <div className="search-input" data-field={name}>
      {home && <Search aria-hidden="true" size={19} />}
      <input
        ref={input}
        id={id}
        role="combobox"
        aria-autocomplete="list"
        aria-expanded={expanded}
        aria-controls={expanded ? listId : undefined}
        aria-activedescendant={expanded && active >= 0 ? `${listId}-${active}` : undefined}
        autoComplete="off"
        name={name}
        type={name === "q" ? "search" : "text"}
        maxLength={80}
        value={value}
        placeholder={placeholder}
        onFocus={show}
        onClick={() => {
          if (!open) show();
        }}
        onBlur={dismiss}
        onKeyDown={handleKeys}
        onChange={(event) => {
          if (menu.current) menu.current.scrollTop = 0;
          setValue(event.target.value);
          setOpen(true);
          setActive(-1);
        }}
      />
      {open && (
        <div className="suggestions">
          <span
            className="sr-only"
            aria-live="polite"
          >{`Liczba podpowiedzi: ${items.length}`}</span>
          {expanded ? (
            <ul ref={menu} id={listId} role="listbox" aria-label="Podpowiedzi wyszukiwania">
              {items.map(({ label, field, value: optionValue }, index) => (
                <li key={field + optionValue} role="presentation">
                  {index === 0 && frequent > 0 && (
                    <p aria-hidden="true">Najczęściej wybierane w tej przeglądarce</p>
                  )}
                  {index === frequent && <p aria-hidden="true">{heading}</p>}
                  <div
                    id={`${listId}-${index}`}
                    role="option"
                    aria-selected={active === index}
                    onPointerDown={(event) => event.preventDefault()}
                    onClick={() => select({ label, field, value: optionValue })}
                  >
                    <span>{label}</span>
                    <small>{optionTypes[field]}</small>
                    {home && <ArrowUpRight aria-hidden="true" size={16} />}
                  </div>
                </li>
              ))}
            </ul>
          ) : (
            <p>Brak podpowiedzi. Spróbuj innej nazwy lub nuty.</p>
          )}
        </div>
      )}
    </div>
  );
}
