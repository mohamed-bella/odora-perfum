import type { Metadata } from "next";
import Link from "next/link";

import { ProductCatalogGrid } from "@/components/storefront/product-catalog-grid";
import { getCategories } from "@/lib/db/categories";
import { getProducts } from "@/lib/db/products";

export const metadata: Metadata = {
  title: "La Collection",
  description: "Découvrez l'ensemble de la collection de haute parfumerie ODORA.",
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

  const cardProducts = products.map((product) => ({
    id: product.id,
    slug: product.slug,
    name: product.name,
    image: product.image,
    categoryName: product.categoryName,
    size: product.size,
    price: product.price,
    compareAtPrice: product.compareAtPrice,
    featured: product.featured,
  }));

  return (
    <section className="page-shell py-16 sm:py-24">
      <div className="max-w-2xl">
        <p className="eyebrow">{activeCategory ? activeCategory.name : "Toutes les fragrances"}</p>
        <h1 className="display-title mt-4 text-4xl sm:text-6xl lg:text-8xl break-words">
          {activeCategory ? activeCategory.name : "La collection"}
        </h1>
        <p className="mt-6 max-w-xl text-sm leading-7 text-black/55">
          Des créations olfactives conçues pour révéler leur caractère sur votre peau. Découvrez nos accords boisés, floraux, ambrés et frais à travers l'univers ODORA.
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
            Tous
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

      {cardProducts.length > 0 ? (
        <ProductCatalogGrid key={activeCategorySlug ?? "all"} products={cardProducts} />
      ) : (
        <div className="mt-12 py-16 text-center text-black/50">
          <p className="text-base font-medium">Aucun parfum trouvé dans cette catégorie.</p>
          <Link
            href="/store"
            className="mt-4 inline-block text-xs font-bold uppercase tracking-wider text-[#d71920] underline underline-offset-4"
          >
            Voir toutes les fragrances
          </Link>
        </div>
      )}
    </section>
  );
}
