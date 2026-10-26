import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, MessageCircle, ShieldCheck, Truck, PackageCheck } from "lucide-react";

import { AddToCart } from "@/components/storefront/add-to-cart";
import { ProductMediaGallery } from "@/components/storefront/product-media-gallery";
import { ProductReviewsSection } from "@/components/storefront/product-reviews-section";
import { ProductDirectOrderForm } from "@/components/storefront/product-direct-order-form";
import { MobileStickyOrderBar } from "@/components/storefront/mobile-sticky-order-bar";
import { JsonLd } from "@/components/seo/json-ld";
import { getProductBySlug } from "@/lib/db/products";
import { getReviews } from "@/lib/db/reviews";
import { formatMoney } from "@/lib/format";
import { absoluteUrl, plainText } from "@/lib/seo";
import { ODORA_WHATSAPP_NUMBER } from "@/lib/constants";

type ProductPageProps = { params: Promise<{ slug: string }> };

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: ProductPageProps): Promise<Metadata> {
  const { slug } = await params;
  const product = await getProductBySlug(slug);
  return product
    ? {
        title: `${product.name} prix Maroc`,
        description: `${plainText(product.description).slice(0, 125)} Prix et disponibilité au Maroc, livraison rapide et paiement à la livraison.`,
        keywords: [`${product.name} prix maroc`, `${product.name} maroc`, "parfum original maroc", product.categoryName ?? "parfum maroc"],
        alternates: { canonical: `/store/${product.slug}` },
        openGraph: { title: `${product.name} au Maroc`, description: plainText(product.description).slice(0, 160), url: `/store/${product.slug}`, type: "website", locale: "fr_MA", images: product.images.map((url) => ({ url, alt: product.name })) },
      }
    : { title: "Parfum introuvable" };
}

export default async function ProductPage({ params }: ProductPageProps) {
  const { slug } = await params;
  const product = await getProductBySlug(slug);
  if (!product) notFound();

  const reviews = getReviews({ includeInactive: false });
  const productUrl = absoluteUrl(`/store/${product.slug}`);
  const productSchema: Record<string, unknown> = {
    "@context": "https://schema.org",
    "@type": "Product",
    "@id": `${productUrl}#product`,
    name: product.name,
    description: plainText(product.description),
    image: product.images,
    url: productUrl,
    sku: product.sourceProductId ?? product.id,
    brand: { "@type": "Brand", name: product.brand ?? product.name.split(" ")[0] },
    category: product.categoryName ?? "Parfum",
    size: product.size,
  };
  if (product.price > 0) {
    productSchema.offers = {
      "@type": "Offer",
      url: productUrl,
      priceCurrency: "MAD",
      price: product.price,
      availability: product.stock > 0 ? "https://schema.org/InStock" : "https://schema.org/OutOfStock",
      itemCondition: "https://schema.org/NewCondition",
      seller: { "@id": "https://parfumodora.com/#store" },
    };
  }

  const noteGroups = [
    ["Notes de tête", product.topNotes],
    ["Notes de cœur", product.heartNotes],
    ["Notes de fond", product.baseNotes],
  ] as const;

  // Reusable Description, Notes, and USPs block
  const ProductDetailsAndUsps = () => (
    <div className="space-y-8">
      {/* Description */}
      <div className="border-t border-white/20 pt-8">
        <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-white/55">
          Description & Détails
        </p>
        <div
          className="mt-4 prose prose-sm text-white/75 leading-relaxed"
          dangerouslySetInnerHTML={{ __html: product.description }}
        />
      </div>

      {/* Fragrance Composition / Notes (rendered if available) */}
      {noteGroups.some(([, notes]) => notes && notes.length > 0) && (
        <div className="grid grid-cols-3 border-y border-white/20 py-6">
          {noteGroups.map(([label, notes]) => (
            <div key={label} className="pr-4">
              <p className="text-[9px] font-bold uppercase tracking-[0.2em] text-[#8d7448]">
                {label}
              </p>
              <p className="mt-2 text-xs leading-5 text-white/65">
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
    <section className="page-shell py-8 text-white sm:py-14">
      <JsonLd data={[productSchema, { "@context": "https://schema.org", "@type": "BreadcrumbList", itemListElement: [{ "@type": "ListItem", position: 1, name: "Accueil", item: absoluteUrl("/") }, { "@type": "ListItem", position: 2, name: "Parfums", item: absoluteUrl("/store") }, { "@type": "ListItem", position: 3, name: product.name, item: productUrl }] }]} />
      <Link
        href="/store"
        className="inline-flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.2em] text-white/65 hover:text-white"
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
            <h1 className="display-title mt-3 text-3xl font-extrabold text-white break-words sm:text-5xl lg:text-6xl">
              {product.name}
            </h1>
            <p className="mt-5 text-2xl font-extrabold text-white">{product.price > 0 ? formatMoney(product.price) : "Prix sur demande"}</p>
            <p className="mt-2 text-xs font-semibold text-[#8b1e24]">4,9/5 · Plus de 400 avis de notre communauté Instagram</p>

            {/* 1. Form Under the Price */}
            <div className="mt-3">
              <ProductDirectOrderForm product={product} />
            </div>

            {/* Secondary Action Buttons */}
            <div className="space-y-3 pt-1">
              <AddToCart product={product} />
              <a
                href={`https://wa.me/${ODORA_WHATSAPP_NUMBER}?text=${encodeURIComponent(
                  `Bonjour ODORA, je souhaite connaître le prix et la disponibilité du parfum ${product.name} (${product.size}).`
                )}`}
                target="_blank"
                rel="noopener noreferrer"
                className="whatsapp-cta flex h-14 w-full items-center justify-center gap-2 rounded-full border text-sm font-extrabold uppercase tracking-[0.08em] transition-all"
              >
                <MessageCircle className="size-5" />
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
