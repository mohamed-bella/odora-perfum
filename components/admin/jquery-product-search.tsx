"use client";

import { useEffect, useRef } from "react";
import { Search } from "lucide-react";
import { loadJqueryUi } from "@/lib/client/jquery-ui";

export function JQueryProductSearch({
  value,
  onChange,
  names,
}: {
  value: string;
  onChange: (value: string) => void;
  names: string[];
}) {
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    let cancelled = false;
    let searchInput: JQuery<HTMLInputElement> | null = null;

    async function enableSuggestions() {
      const jquery = await loadJqueryUi();
      if (cancelled) return;
      if (cancelled || !inputRef.current) return;

      searchInput = jquery(inputRef.current);
      searchInput.autocomplete({
        source: names,
        minLength: 2,
        delay: 100,
        appendTo: inputRef.current.parentElement ?? undefined,
        select: (_event, ui) => {
          onChange(String(ui.item.value ?? ""));
        },
      });
    }

    void enableSuggestions();
    return () => {
      cancelled = true;
      if (searchInput?.autocomplete("instance")) searchInput.autocomplete("destroy");
    };
  }, [names, onChange]);

  return (
    <div className="position-relative flex-grow-1" style={{ minWidth: 230 }}>
      <label htmlFor="admin-product-search" className="visually-hidden">Rechercher un produit</label>
      <Search size={16} aria-hidden="true" className="position-absolute top-50 translate-middle-y text-secondary" style={{ left: 13, zIndex: 2 }} />
      <input
        ref={inputRef}
        id="admin-product-search"
        type="search"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder="Rechercher un parfum…"
        autoComplete="off"
        className="form-control form-control-sm ps-5"
      />
    </div>
  );
}
