"use client";

import { useEffect, useRef, useState } from "react";

import { ProductCard, type ProductCardData } from "@/components/storefront/product-card";
import { PerfumeSearchField, usePerfumeSearch } from "@/components/storefront/perfume-search";

const INITIAL_BATCH = 16;
const NEXT_BATCH = 16;

export function ProductCatalogGrid({ products, initialSearch = "" }: { products: ProductCardData[]; initialSearch?: string }) {
  const [visibleCount, setVisibleCount] = useState(Math.min(INITIAL_BATCH, products.length));
  const loadMoreRef = useRef<HTMLDivElement>(null);
  const search = usePerfumeSearch(products, initialSearch);

  function handleSearchChange(value: string) {
    search.setQuery(value);
    setVisibleCount(Math.min(INITIAL_BATCH, products.length));
  }

  useEffect(() => {
    const target = loadMoreRef.current;
    if (!target || visibleCount >= search.results.length || !("IntersectionObserver" in window)) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        observer.disconnect();
        setVisibleCount((count) => Math.min(count + NEXT_BATCH, search.results.length));
      },
      { rootMargin: "600px 0px" }
    );

    observer.observe(target);
    return () => observer.disconnect();
  }, [search.results.length, visibleCount]);

  return (
    <>
      <div className="mt-10 max-w-3xl">
        <PerfumeSearchField
          id="catalog-perfume-search"
          value={search.query}
          onChange={handleSearchChange}
          resultCount={search.results.length}
          isSearching={search.isSearching}
        />
      </div>

      {search.results.length > 0 ? (
        <div className="mt-8 grid auto-rows-fr grid-cols-2 gap-x-4 gap-y-6 sm:grid-cols-3 sm:gap-x-6 sm:gap-y-8 lg:grid-cols-4">
          {search.results.slice(0, visibleCount).map((product, index) => (
            <ProductCard key={product.id} product={product} priority={index < 2} />
          ))}
        </div>
      ) : !search.isSearching ? (
        <div className="mt-8 rounded-2xl border border-dashed border-white/25 px-5 py-14 text-center text-sm text-white/70">
          Aucun parfum ne correspond à cette recherche.
        </div>
      ) : null}

      {visibleCount < search.results.length && (
        <div ref={loadMoreRef} className="flex flex-col items-center gap-3 py-12">
          <p className="text-xs text-white/60">
            {visibleCount} sur {search.results.length} parfums
          </p>
          <button
            type="button"
            onClick={() => setVisibleCount((count) => Math.min(count + NEXT_BATCH, search.results.length))}
            className="rounded-full border border-[#8b1e24]/30 bg-white px-6 py-2.5 text-xs font-bold uppercase tracking-wider text-[#8b1e24] transition-colors hover:bg-[#8b1e24] hover:text-white"
          >
            Voir plus de parfums
          </button>
        </div>
      )}
    </>
  );
}
