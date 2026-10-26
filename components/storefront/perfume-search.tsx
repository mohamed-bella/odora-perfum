"use client";

import { useDeferredValue, useMemo, useState } from "react";
import { LoaderCircle, Search, X } from "lucide-react";

import type { ProductCardData } from "@/components/storefront/product-card";

function normalise(value: string): string {
  return value
    .toLocaleLowerCase("fr")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .trim();
}

function matches(product: ProductCardData, query: string): boolean {
  if (!query) return true;
  const haystack = normalise([product.name, product.categoryName, product.size].filter(Boolean).join(" "));
  return query.split(/\s+/).every((term) => haystack.includes(term));
}

export function usePerfumeSearch(products: ProductCardData[], initialQuery = "") {
  const [query, setQuery] = useState(initialQuery);
  const deferredQuery = useDeferredValue(query);
  const normalizedQuery = normalise(deferredQuery);
  const results = useMemo(
    () => products.filter((product) => matches(product, normalizedQuery)),
    [normalizedQuery, products]
  );

  return {
    query,
    setQuery,
    results,
    isSearching: query !== deferredQuery,
  };
}

interface PerfumeSearchFieldProps {
  id: string;
  value: string;
  onChange: (value: string) => void;
  resultCount: number;
  isSearching: boolean;
  variant?: "dark" | "light";
}

export function PerfumeSearchField({
  id,
  value,
  onChange,
  resultCount,
  isSearching,
  variant = "dark",
}: PerfumeSearchFieldProps) {
  const hasQuery = value.trim().length > 0;
  const isDark = variant === "dark";

  return (
    <div>
      <label htmlFor={id} className={`mb-2 block text-[10px] font-bold uppercase tracking-[0.18em] ${isDark ? "text-white/70" : "text-black/55"}`}>
        Rechercher un parfum
      </label>
      <div className={`flex min-h-13 items-center gap-3 rounded-2xl border px-4 shadow-sm transition-colors focus-within:ring-2 ${isDark ? "border-white/20 bg-white text-black focus-within:border-white focus-within:ring-white/25" : "border-black/10 bg-white text-black focus-within:border-[#8b1e24] focus-within:ring-[#8b1e24]/15"}`}>
        {isSearching ? (
          <LoaderCircle className="size-5 shrink-0 animate-spin text-[#8b1e24]" aria-hidden="true" />
        ) : (
          <Search className="size-5 shrink-0 text-[#8b1e24]" aria-hidden="true" />
        )}
        <input
          id={id}
          type="search"
          autoComplete="off"
          value={value}
          onChange={(event) => onChange(event.target.value)}
          placeholder="Ex. Kayali, Chanel, vanille…"
          className="min-w-0 flex-1 bg-transparent py-3 text-sm font-medium outline-none placeholder:text-black/40"
          aria-controls={`${id}-status`}
        />
        {hasQuery ? (
          <button
            type="button"
            onClick={() => onChange("")}
            className="grid size-8 shrink-0 place-items-center rounded-full text-black/45 transition-colors hover:bg-black/5 hover:text-black"
            aria-label="Effacer la recherche"
          >
            <X className="size-4" />
          </button>
        ) : null}
      </div>
      <p id={`${id}-status`} aria-live="polite" className={`mt-2 min-h-5 text-xs ${isDark ? "text-white/65" : "text-black/55"}`}>
        {isSearching
          ? "Recherche des parfums…"
          : hasQuery
            ? `${resultCount} parfum${resultCount === 1 ? "" : "s"} trouvé${resultCount === 1 ? "" : "s"}`
            : "Recherchez par marque, nom, famille ou contenance."}
      </p>
    </div>
  );
}
