import type { Metadata } from "next";
import Link from "next/link";

import { ProductCatalogGrid } from "@/components/storefront/product-catalog-grid";
import { getCategories } from "@/lib/db/categories";
import { getProducts } from "@/lib/db/products";
import { mainSeoPages, seoGuides } from "@/lib/seo-guides";
import { programmaticSeoPages } from "@/lib/programmatic-seo";

export const metadata: Metadata = {
  title: "Parfum Maroc : collection femme, homme et unisexe",
  description: "Découvrez notre collection de parfums originaux au Maroc : femme, homme et unisexe, prix justes et livraison rapide.",
  keywords: ["parfum maroc", "parfum homme maroc", "parfum femme maroc", "parfum prix maroc"],
  alternates: { canonical: "/store" },
};

export const dynamic = "force-dynamic";

interface StorePageProps {
  searchParams?: Promise<{ category?: string; q?: string }>;
}

export default async function StorePage({ searchParams }: StorePageProps) {
  const resolvedParams = await searchParams;
  const activeCategorySlug = resolvedParams?.category;
  const initialSearch = resolvedParams?.q?.trim() ?? "";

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
    <section className="page-shell py-16 text-white sm:py-24">
      <div className="max-w-2xl">
        <p className="eyebrow">{activeCategory ? activeCategory.name : "Toutes les fragrances"}</p>
        <h1 className="display-title mt-4 text-4xl sm:text-6xl lg:text-8xl break-words">
          {activeCategory ? activeCategory.name : "La collection"}
        </h1>
        <p className="mt-6 max-w-xl text-sm leading-7 text-white/65">
          Des créations olfactives conçues pour révéler leur caractère sur votre peau. Découvrez nos accords boisés, floraux, ambrés et frais à travers l'univers ODORA.
        </p>
      </div>

      {categories.length > 0 && (
        <div className="mt-10 flex flex-wrap items-center gap-2 overflow-x-auto pb-2">
          <Link
            href="/store"
            className={`rounded-full px-5 py-2 text-xs font-bold uppercase tracking-[0.1em] transition-colors ${
              !activeCategorySlug
                ? "bg-white text-[#74161c]"
                : "bg-white/10 text-white/80 hover:bg-white/20 hover:text-white"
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
                    ? "bg-white text-[#74161c]"
                    : "bg-white/10 text-white/80 hover:bg-white/20 hover:text-white"
                }`}
              >
                {cat.name}
              </Link>
            );
          })}
        </div>
      )}

      {cardProducts.length > 0 ? (
        <ProductCatalogGrid key={`${activeCategorySlug ?? "all"}:${initialSearch}`} products={cardProducts} initialSearch={initialSearch} />
      ) : (
        <div className="mt-12 py-16 text-center text-white/60">
          <p className="text-base font-medium">Aucun parfum trouvé dans cette catégorie.</p>
          <Link
            href="/store"
            className="mt-4 inline-block text-xs font-bold uppercase tracking-wider text-[#d71920] underline underline-offset-4"
          >
            Voir toutes les fragrances
          </Link>
        </div>
      )}

      <aside className="mt-20 border-t border-white/20 pt-10" aria-labelledby="seo-guides-title">
        <h2 id="seo-guides-title" className="text-xl font-bold">Guides parfums et prix au Maroc</h2>
        <p className="mt-2 max-w-2xl text-sm leading-6 text-white/65">Comparez les familles olfactives, les formats et les versions avant de demander un prix.</p>
        <div className="mt-5 flex flex-wrap gap-2">
          {mainSeoPages.map((guide) => <Link key={guide.slug} href={`/${guide.slug}`} className="rounded-full border border-white/25 px-4 py-2 text-xs font-semibold text-white/90 hover:border-white hover:text-white">{guide.heading}</Link>)}
          {seoGuides.map((guide) => <Link key={guide.slug} href={`/guides/${guide.slug}`} className="rounded-full border border-white/25 px-4 py-2 text-xs font-semibold text-white/90 hover:border-white hover:text-white">{guide.heading}</Link>)}
          {programmaticSeoPages.map((guide) => <Link key={`programmatic-${guide.slug}`} href={`/parfums-maroc/${guide.slug}`} className="rounded-full border border-white/25 px-4 py-2 text-xs font-semibold text-white/90 hover:border-white hover:text-white">{guide.keyword}</Link>)}
        </div>
      </aside>
    </section>
  );
}
