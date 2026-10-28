import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowUpRight, MessageCircle, ShieldCheck, Truck, PackageCheck } from "lucide-react";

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
    <div className="space-y-8 text-[#29180b]">
      {/* Description */}
      <div className="border-t border-[#ddcda9] pt-8">
        <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#9b6d2c]">
          Description & Détails
        </p>
        <div
          className="prose prose-sm mt-4 max-w-none leading-relaxed text-[#5f4a32]"
          dangerouslySetInnerHTML={{ __html: product.description }}
        />
      </div>

      {/* Fragrance Composition / Notes (rendered if available) */}
      {noteGroups.some(([, notes]) => notes && notes.length > 0) && (
        <div className="grid grid-cols-1 gap-5 border-y border-[#ddcda9] py-6 sm:grid-cols-3 sm:gap-0">
          {noteGroups.map(([label, notes]) => (
            <div key={label} className="pr-4 sm:border-r sm:border-[#eadfc6] sm:last:border-r-0">
              <p className="text-[9px] font-bold uppercase tracking-[0.2em] text-[#9b6d2c]">
                {label}
              </p>
              <p className="mt-2 text-xs leading-5 text-[#5f4a32]">
                {notes.join(", ")}
              </p>
            </div>
          ))}
        </div>
      )}

      {/* Luxury USPs Card */}
      <div className="space-y-3.5 rounded-2xl border border-[#e4d7bc] bg-white p-5 shadow-[0_12px_30px_rgba(61,35,10,0.08)]">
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
    <section className="page-shell py-8 text-white sm:py-12">
      <JsonLd data={[productSchema, { "@context": "https://schema.org", "@type": "BreadcrumbList", itemListElement: [{ "@type": "ListItem", position: 1, name: "Accueil", item: absoluteUrl("/") }, { "@type": "ListItem", position: 2, name: "Parfums", item: absoluteUrl("/store") }, { "@type": "ListItem", position: 3, name: product.name, item: productUrl }] }]} />
      <div className="flex flex-wrap items-center justify-between gap-4">
        <Link
          href="/store"
          className="inline-flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.2em] text-white/65 transition-colors hover:text-white"
        >
          <ArrowLeft className="size-4" /> Retour à la collection
        </Link>
        <span className="inline-flex items-center gap-2 rounded-full border border-[#d7b872]/35 bg-black/10 px-3 py-1.5 text-[9px] font-bold uppercase tracking-[0.18em] text-[#f0d797]">
          <ShieldCheck className="size-3.5" /> Stock direct vérifié
        </span>
      </div>

      <div className="mt-7 grid items-start gap-7 lg:grid-cols-[1.08fr_0.92fr] lg:gap-10">
        {/* Left Column: Gallery + (On Desktop: Description & USPs under gallery) */}
        <div>
          <div className="rounded-[2rem] border border-[#e2c98e]/45 bg-[#fffaf0] p-2 shadow-[0_22px_55px_rgba(30,8,8,0.25)] sm:p-4">
            <ProductMediaGallery images={product.images} name={product.name} />
          </div>

          {/* Desktop Only: Description and USPs under the gallery */}
          <div className="mt-8 hidden rounded-[2rem] border border-[#e2c98e]/35 bg-[#fffaf0] p-6 shadow-[0_16px_40px_rgba(30,8,8,0.16)] lg:block sm:p-8">
            <ProductDetailsAndUsps />
          </div>
        </div>

        {/* Right Column: Title, Price, Direct Order Form, Actions (Sticky on Desktop) */}
        <div className="py-2 lg:sticky lg:top-8 self-start">
          <div className="w-full max-w-xl rounded-[2rem] border border-[#e2c98e]/45 bg-[#fffaf0] p-5 text-[#29180b] shadow-[0_22px_55px_rgba(30,8,8,0.22)] sm:p-8">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <p className="eyebrow !text-[#9b6d2c]">{product.categoryName ?? product.size}</p>
              <span className="rounded-full bg-[#f1e3c4] px-3 py-1 text-[9px] font-bold uppercase tracking-[0.16em] text-[#79531f]">
                {product.stock > 0 ? "Disponible" : "Sur commande"}
              </span>
            </div>
            <h1 className="display-title mt-4 break-words text-3xl font-extrabold leading-[1.05] text-[#29180b] sm:text-5xl">
              {product.name}
            </h1>
            <div className="mt-5 flex flex-wrap items-end justify-between gap-3 border-b border-[#e4d7bc] pb-5">
              <p className="text-2xl font-extrabold tracking-tight text-[#9b6d2c]">{product.price > 0 ? formatMoney(product.price) : "Prix sur demande"}</p>
              <p className="text-right text-[10px] font-semibold leading-4 text-[#795f3b]">★ 4,9/5<br />400+ avis clients</p>
            </div>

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
                className="whatsapp-cta flex min-h-[68px] w-full items-center gap-3 rounded-2xl border px-4 text-left transition-all sm:px-5"
              >
                <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-white/20 shadow-inner">
                  <MessageCircle className="size-6" />
                </span>
                <span className="flex min-w-0 flex-1 flex-col">
                  <span className="text-xs font-extrabold uppercase tracking-[0.08em]">Commander sur WhatsApp</span>
                  <span className="mt-1 text-[10px] font-semibold normal-case tracking-normal text-white/85">Réponse rapide · {ODORA_WHATSAPP_NUMBER.replace("212", "0")}</span>
                </span>
                <ArrowUpRight className="size-5 shrink-0" />
              </a>
            </div>

            {/* Mobile Only: Description and USPs underneath actions on mobile screens */}
            <div className="mt-10 rounded-2xl border border-[#e2d5bb] bg-white p-5 lg:hidden">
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
