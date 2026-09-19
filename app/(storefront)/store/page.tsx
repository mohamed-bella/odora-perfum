import type { Metadata } from "next";
import Link from "next/link";

import { ProductCard } from "@/components/storefront/product-card";
import { getCategories } from "@/lib/db/categories";
import { getProducts } from "@/lib/db/products";

export const metadata: Metadata = {
  title: "The Collection",
  description: "Discover the complete ODORA fine fragrance collection.",
};

export const dynamic = "force-dynamic";

interface StorePageProps {
  searchParams?: Promise<{ category?: string }>;
}

export default async function StorePage({ searchParams }: StorePageProps) {
  const resolvedParams = await searchParams;
  const activeCategorySlug = resolvedParams?.category;

  const [categories, products] = await Promise.all([
    getCategories({ includeInactive: false }),
    getProducts({ categorySlug: activeCategorySlug }),
  ]);

  const activeCategory = activeCategorySlug
    ? categories.find((c) => c.slug === activeCategorySlug)
    : null;

  return (
    <section className="page-shell py-16 sm:py-24">
      <div className="max-w-2xl">
        <p className="eyebrow">{activeCategory ? activeCategory.name : "All fragrances"}</p>
        <h1 className="display-title mt-4 text-6xl sm:text-8xl">
          {activeCategory ? activeCategory.name : "The collection"}
        </h1>
        <p className="mt-6 max-w-xl text-sm leading-7 text-black/55">
          Compositions made to evolve slowly on skin. Discover woods, florals, resins and light through the ODORA lens.
        </p>
      </div>

      {categories.length > 0 && (
        <div className="mt-10 flex flex-wrap items-center gap-2 overflow-x-auto pb-2">
          <Link
            href="/store"
            className={`rounded-full px-5 py-2 text-xs font-bold uppercase tracking-[0.1em] transition-colors ${
              !activeCategorySlug
                ? "bg-black text-white"
                : "bg-black/5 text-black/70 hover:bg-black/10 hover:text-black"
            }`}
          >
            All
          </Link>
          {categories.map((cat) => {
            const isCurrent = activeCategorySlug === cat.slug;
            return (
              <Link
                key={cat.id}
                href={`/store?category=${cat.slug}`}
                className={`rounded-full px-5 py-2 text-xs font-bold uppercase tracking-[0.1em] transition-colors ${
                  isCurrent
                    ? "bg-black text-white"
                    : "bg-black/5 text-black/70 hover:bg-black/10 hover:text-black"
                }`}
              >
                {cat.name}
              </Link>
            );
          })}
        </div>
      )}

      <div className="mt-12 grid grid-cols-2 gap-x-4 gap-y-10 sm:grid-cols-3 lg:grid-cols-4">
        {products.length > 0 ? (
          products.map((product) => <ProductCard key={product.id} product={product} />)
        ) : (
          <div className="col-span-full py-16 text-center text-black/50">
            <p className="text-base font-medium">No fragrances found in this category.</p>
            <Link
              href="/store"
              className="mt-4 inline-block text-xs font-bold uppercase tracking-wider text-[#d71920] underline underline-offset-4"
            >
              View all fragrances
            </Link>
          </div>
        )}
      </div>
    </section>
  );
}
