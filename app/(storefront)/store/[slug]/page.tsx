import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, MessageCircle, ShieldCheck, Truck, PackageCheck } from "lucide-react";

import { AddToCart } from "@/components/storefront/add-to-cart";
import { ProductMediaGallery } from "@/components/storefront/product-media-gallery";
import { ProductReviewsSection } from "@/components/storefront/product-reviews-section";
import { ProductDirectOrderForm } from "@/components/storefront/product-direct-order-form";
import { MobileStickyOrderBar } from "@/components/storefront/mobile-sticky-order-bar";
import { getProductBySlug } from "@/lib/db/products";
import { getReviews } from "@/lib/db/reviews";
import { formatMoney } from "@/lib/format";

type ProductPageProps = { params: Promise<{ slug: string }> };

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: ProductPageProps): Promise<Metadata> {
  const { slug } = await params;
  const product = await getProductBySlug(slug);
  return product
    ? { title: product.name, description: product.description.replace(/<[^>]+>/g, "").slice(0, 160) }
    : { title: "Parfum introuvable" };
}

export default async function ProductPage({ params }: ProductPageProps) {
  const { slug } = await params;
  const product = await getProductBySlug(slug);
  if (!product) notFound();

  const reviews = getReviews({ includeInactive: false });

  const noteGroups = [
    ["Notes de tête", product.topNotes],
    ["Notes de cœur", product.heartNotes],
    ["Notes de fond", product.baseNotes],
  ] as const;

  // Reusable Description, Notes, and USPs block
  const ProductDetailsAndUsps = () => (
    <div className="space-y-8">
      {/* Description */}
      <div className="border-t border-black/10 pt-8">
        <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-black/40">
          Description & Détails
        </p>
        <div
          className="mt-4 prose prose-sm text-black/65 leading-relaxed"
          dangerouslySetInnerHTML={{ __html: product.description }}
        />
      </div>

      {/* Fragrance Composition / Notes (rendered if available) */}
      {noteGroups.some(([, notes]) => notes && notes.length > 0) && (
        <div className="grid grid-cols-3 border-y border-black/10 py-6">
          {noteGroups.map(([label, notes]) => (
            <div key={label} className="pr-4">
              <p className="text-[9px] font-bold uppercase tracking-[0.2em] text-[#8d7448]">
                {label}
              </p>
              <p className="mt-2 text-xs leading-5 text-black/55">
                {notes.join(", ")}
              </p>
            </div>
          ))}
        </div>
      )}

      {/* Luxury USPs Card */}
      <div className="rounded-2xl border border-black/8 bg-white p-5 shadow-xs space-y-3.5">
        <div className="flex items-start gap-3">
          <ShieldCheck className="size-5 text-emerald-600 shrink-0 mt-0.5" />
          <div>
            <p className="text-xs font-bold text-black">Stock Direct 100% Original</p>
            <p className="text-[11px] text-black/50">
              Flacons originaux certifiés issus des stocks directs, garantis sans intermédiaire.
            </p>
          </div>
        </div>
        <div className="flex items-start gap-3 border-t border-black/5 pt-3">
          <Truck className="size-5 text-emerald-600 shrink-0 mt-0.5" />
          <div>
            <p className="text-xs font-bold text-black">Livraison Rapide Gratuite</p>
            <p className="text-[11px] text-black/50">
              Expédition soignée en 24h à 48h partout au Maroc.
            </p>
          </div>
        </div>
        <div className="flex items-start gap-3 border-t border-black/5 pt-3">
          <PackageCheck className="size-5 text-emerald-600 shrink-0 mt-0.5" />
          <div>
            <p className="text-xs font-bold text-black">Paiement à la Livraison</p>
            <p className="text-[11px] text-black/50">
              Inspectez votre flacon à la réception en toute sérénité avant de régler.
            </p>
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <section className="page-shell py-8 sm:py-14">
      <Link
        href="/store"
        className="inline-flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.2em] text-black/50 hover:text-black"
      >
        <ArrowLeft className="size-4" /> Retour à la collection
      </Link>

      <div className="mt-8 grid gap-10 lg:grid-cols-[1.08fr_0.92fr] lg:gap-16 items-start">
        {/* Left Column: Gallery + (On Desktop: Description & USPs under gallery) */}
        <div>
          <ProductMediaGallery images={product.images} name={product.name} />

          {/* Desktop Only: Description and USPs under the gallery */}
          <div className="hidden lg:block mt-12">
            <ProductDetailsAndUsps />
          </div>
        </div>

        {/* Right Column: Title, Price, Direct Order Form, Actions (Sticky on Desktop) */}
        <div className="py-2 lg:sticky lg:top-8 self-start">
          <div className="w-full max-w-lg">
            <p className="eyebrow">{product.categoryName ?? product.size}</p>
            <h1 className="display-title mt-3 text-3xl sm:text-5xl lg:text-6xl font-extrabold text-black break-words">
              {product.name}
            </h1>
            <p className="mt-5 text-2xl font-extrabold text-black">{product.price > 0 ? formatMoney(product.price) : "Prix sur demande"}</p>

            {/* 1. Form Under the Price */}
            <div className="mt-3">
              <ProductDirectOrderForm product={product} />
            </div>

            {/* Secondary Action Buttons */}
            <div className="space-y-3 pt-1">
              <AddToCart product={product} />
              <a
                href={`https://wa.me/212705221916?text=${encodeURIComponent(
                  `Bonjour ODORA, je souhaite connaître le prix et la disponibilité du parfum ${product.name} (${product.size}).`
                )}`}
                target="_blank"
                rel="noopener noreferrer"
                className="flex h-12 w-full items-center justify-center gap-2 rounded-full border border-black/15 bg-white text-xs font-bold uppercase tracking-wider text-black transition-all hover:border-black hover:bg-black/5"
              >
                <MessageCircle className="size-4 text-emerald-600" />
                <span>Commander directement sur WhatsApp</span>
              </a>
            </div>

            {/* Mobile Only: Description and USPs underneath actions on mobile screens */}
            <div className="block lg:hidden mt-10">
              <ProductDetailsAndUsps />
            </div>
          </div>
        </div>
      </div>

      {/* Real Customer Review Screenshots Grid */}
      <ProductReviewsSection reviews={reviews} />

      {/* Mobile Fixed Button to Scroll Back to Form */}
      <MobileStickyOrderBar price={product.price} targetId="direct-order-form" />
    </section>
  );
}
