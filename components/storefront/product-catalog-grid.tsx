"use client";

import { useEffect, useRef, useState } from "react";

import { ProductCard, type ProductCardData } from "@/components/storefront/product-card";

const INITIAL_BATCH = 16;
const NEXT_BATCH = 16;

export function ProductCatalogGrid({ products }: { products: ProductCardData[] }) {
  const [visibleCount, setVisibleCount] = useState(Math.min(INITIAL_BATCH, products.length));
  const loadMoreRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const target = loadMoreRef.current;
    if (!target || visibleCount >= products.length || !("IntersectionObserver" in window)) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        observer.disconnect();
        setVisibleCount((count) => Math.min(count + NEXT_BATCH, products.length));
      },
      { rootMargin: "600px 0px" }
    );

    observer.observe(target);
    return () => observer.disconnect();
  }, [products.length, visibleCount]);

  return (
    <>
      <div className="mt-12 grid grid-cols-2 gap-x-4 gap-y-10 sm:grid-cols-3 lg:grid-cols-4">
        {products.slice(0, visibleCount).map((product, index) => (
          <ProductCard key={product.id} product={product} priority={index < 2} />
        ))}
      </div>

      {visibleCount < products.length && (
        <div ref={loadMoreRef} className="flex flex-col items-center gap-3 py-12">
          <p className="text-xs text-black/50">
            {visibleCount} sur {products.length} parfums
          </p>
          <button
            type="button"
            onClick={() => setVisibleCount((count) => Math.min(count + NEXT_BATCH, products.length))}
            className="rounded-full border border-[#8b1e24]/30 bg-white px-6 py-2.5 text-xs font-bold uppercase tracking-wider text-[#8b1e24] transition-colors hover:bg-[#8b1e24] hover:text-white"
          >
            Voir plus de parfums
          </button>
        </div>
      )}
    </>
  );
}
