"use client";

import Link from "next/link";

import { ProductCard, type ProductCardData } from "@/components/storefront/product-card";
import { PerfumeSearchField, usePerfumeSearch } from "@/components/storefront/perfume-search";

const MAX_HOME_RESULTS = 12;

export function HomePerfumeSearch({ products }: { products: ProductCardData[] }) {
  const search = usePerfumeSearch(products);
  const hasQuery = search.query.trim().length > 0;
  const displayedResults = search.results.slice(0, MAX_HOME_RESULTS);

  return (
    <section className="page-shell py-8 sm:py-10" aria-label="Recherche de parfum">
      <div className="mx-auto max-w-3xl rounded-3xl border border-white/15 bg-black/10 p-4 shadow-[0_18px_45px_rgba(28,0,4,0.2)] sm:p-6">
        <p className="text-center text-[10px] font-bold uppercase tracking-[0.22em] text-[#f3b6b9]">Trouver votre signature</p>
        <h2 className="mt-2 text-center text-2xl font-extrabold uppercase tracking-tight text-white sm:text-3xl">Cherchez votre parfum</h2>
        <div className="mt-5">
          <PerfumeSearchField
            id="home-perfume-search"
            value={search.query}
            onChange={search.setQuery}
            resultCount={search.results.length}
            isSearching={search.isSearching}
          />
        </div>
      </div>

      {hasQuery ? (
        <div className="mt-6">
          {displayedResults.length > 0 ? (
            <>
              <div className="grid auto-rows-fr grid-cols-2 gap-4 sm:grid-cols-3 sm:gap-6 lg:grid-cols-4">
                {displayedResults.map((product, index) => (
                  <ProductCard key={product.id} product={product} priority={index < 2} />
                ))}
              </div>
              {search.results.length > MAX_HOME_RESULTS ? (
                <div className="mt-6 text-center">
                  <Link
                    href={`/store?q=${encodeURIComponent(search.query.trim())}`}
                    className="inline-flex rounded-full border border-white/30 bg-white px-5 py-2.5 text-xs font-bold uppercase tracking-[0.12em] text-[#74161c] transition-colors hover:bg-[#f7dce7]"
                  >
                    Voir les {search.results.length} résultats
                  </Link>
                </div>
              ) : null}
            </>
          ) : !search.isSearching ? (
            <p className="rounded-2xl border border-dashed border-white/25 px-5 py-10 text-center text-sm text-white/70">
              Aucun parfum ne correspond à cette recherche. Essayez une marque, une note ou une contenance.
            </p>
          ) : null}
        </div>
      ) : null}
    </section>
  );
}
