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
import { ODORA_PHONE_NATIONAL, ODORA_WHATSAPP_NUMBER } from "@/lib/constants";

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

  const shortDescription = plainText(product.description).slice(0, 190);

  // Reusable description and fragrance notes block. It intentionally stays flat:
  // the product page uses dividers and spacing instead of nested cards.
  const ProductDetailsAndUsps = () => (
    <div className="space-y-10 text-white">
      <section>
        <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-[#f0d797]">Le parfum</p>
        <h2 className="mt-3 text-xl font-bold tracking-tight sm:text-2xl">À propos de ce parfum</h2>
        <div
          className="prose prose-sm prose-invert mt-4 max-w-none leading-7 text-white/70"
          dangerouslySetInnerHTML={{ __html: product.description }}
        />
      </section>

      {noteGroups.some(([, notes]) => notes && notes.length > 0) && (
        <section className="border-t border-white/15 pt-7">
          <h2 className="text-xl font-bold tracking-tight sm:text-2xl">Notes olfactives</h2>
          <div className="mt-5 grid gap-5 sm:grid-cols-3 sm:gap-7">
            {noteGroups.map(([label, notes]) => (
              <div key={label}>
                <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#f0d797]">{label}</p>
                <p className="mt-2 text-sm leading-6 text-white/70">{notes.join(", ")}</p>
              </div>
            ))}
          </div>
        </section>
      )}

      <section className="border-t border-white/15 pt-7">
        <h2 className="text-xl font-bold tracking-tight sm:text-2xl">Simple et sûr</h2>
        <div className="mt-5 divide-y divide-white/15">
          <div className="flex items-start gap-3 py-4 first:pt-0">
            <ShieldCheck className="mt-0.5 size-5 shrink-0 text-[#f0d797]" />
            <div><p className="text-sm font-semibold">Stock direct et vérifié</p><p className="mt-1 text-xs leading-5 text-white/60">Flacons originaux sélectionnés par ODORA.</p></div>
          </div>
          <div className="flex items-start gap-3 py-4">
            <Truck className="mt-0.5 size-5 shrink-0 text-[#f0d797]" />
            <div><p className="text-sm font-semibold">Livraison offerte au Maroc</p><p className="mt-1 text-xs leading-5 text-white/60">Expédition soignée sous 24 à 48 heures.</p></div>
          </div>
          <div className="flex items-start gap-3 py-4 last:pb-0">
            <PackageCheck className="mt-0.5 size-5 shrink-0 text-[#f0d797]" />
            <div><p className="text-sm font-semibold">Paiement à la livraison</p><p className="mt-1 text-xs leading-5 text-white/60">Vérifiez votre flacon avant de régler.</p></div>
          </div>
        </div>
      </section>
    </div>
  );

  return (
    <section className="page-shell py-6 text-white sm:py-10">
      <JsonLd data={[productSchema, { "@context": "https://schema.org", "@type": "BreadcrumbList", itemListElement: [{ "@type": "ListItem", position: 1, name: "Accueil", item: absoluteUrl("/") }, { "@type": "ListItem", position: 2, name: "Parfums", item: absoluteUrl("/store") }, { "@type": "ListItem", position: 3, name: product.name, item: productUrl }] }]} />
      <div className="flex flex-wrap items-center justify-between gap-4">
        <Link
          href="/store"
          className="inline-flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.2em] text-white/65 transition-colors hover:text-white"
        >
          <ArrowLeft className="size-4" /> Retour à la collection
        </Link>
        <span className="inline-flex items-center gap-2 text-[9px] font-bold uppercase tracking-[0.18em] text-[#f0d797]">
          <ShieldCheck className="size-3.5" /> Stock vérifié
        </span>
      </div>

      <div className="mt-8 grid items-start gap-10 lg:grid-cols-[minmax(0,1.02fr)_minmax(340px,0.78fr)] lg:gap-16">
        <div className="min-w-0">
          <ProductMediaGallery key={product.id} images={product.images} name={product.name} />
        </div>

        <div className="min-w-0 lg:sticky lg:top-8">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-2 text-[10px] font-bold uppercase tracking-[0.2em] text-[#f0d797]">
            <span>{product.categoryName ?? product.size}</span>
            <span className="size-1 rounded-full bg-[#f0d797]/70" aria-hidden="true" />
            <span className="text-white/60">{product.stock > 0 ? "Disponible" : "Sur commande"}</span>
          </div>
          <h1 className="display-title mt-4 break-words text-3xl font-extrabold leading-[1.06] text-white sm:text-5xl">
            {product.name}
          </h1>
          <div className="mt-5 flex flex-wrap items-end gap-x-5 gap-y-2 border-b border-white/15 pb-6">
            <p className="text-2xl font-extrabold tracking-tight text-[#f0d797]">{product.price > 0 ? formatMoney(product.price) : "Prix sur demande"}</p>
            <p className="text-xs font-semibold text-white/60">★ 4,9/5 · 400+ avis clients</p>
          </div>
          <p className="mt-6 max-w-xl text-sm leading-7 text-white/70">{shortDescription}{plainText(product.description).length > 190 ? "…" : ""}</p>

          <div id="product-actions" className="mt-8 space-y-3">
            <a
              href={`https://wa.me/${ODORA_WHATSAPP_NUMBER}?text=${encodeURIComponent(
                `Bonjour ODORA, je souhaite commander le parfum ${product.name} (${product.size}).`
              )}`}
              target="_blank"
              rel="noopener noreferrer"
              className="whatsapp-cta flex min-h-16 w-full items-center gap-2 rounded-full border px-3 py-2 text-left transition-all min-[320px]:gap-3 min-[320px]:px-4 sm:px-5"
            >
              <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-white/15 min-[320px]:size-10">
                <MessageCircle className="size-5" />
              </span>
              <span className="flex min-w-0 flex-1 flex-col">
                <span className="break-normal text-xs font-bold leading-5 min-[320px]:text-[13px] sm:text-sm">Commander sur WhatsApp</span>
                <span className="mt-0.5 text-[11px] leading-4 text-white/80">{ODORA_PHONE_NATIONAL}</span>
              </span>
            </a>
            <AddToCart
              product={product}
              className="min-h-11 w-full rounded-full border border-[#f0d797]/50 bg-transparent px-4 text-xs font-bold uppercase tracking-wider text-[#f0d797] hover:bg-[#f0d797]/10"
            />
          </div>

          <div className="mt-8 grid grid-cols-3 border-y border-white/15 py-4">
            <div className="pr-3"><Truck className="size-4 text-[#f0d797]" /><p className="mt-2 text-[10px] font-semibold leading-4 text-white/65">Livraison offerte</p></div>
            <div className="border-x border-white/15 px-3"><PackageCheck className="size-4 text-[#f0d797]" /><p className="mt-2 text-[10px] font-semibold leading-4 text-white/65">Paiement à la livraison</p></div>
            <div className="pl-3"><ShieldCheck className="size-4 text-[#f0d797]" /><p className="mt-2 text-[10px] font-semibold leading-4 text-white/65">Flacon vérifié</p></div>
          </div>
        </div>
      </div>

      <div className="mt-14 grid items-start gap-12 border-t border-white/15 pt-10 lg:grid-cols-[minmax(0,1fr)_minmax(340px,0.72fr)] lg:gap-16">
        <ProductDetailsAndUsps />
        <ProductDirectOrderForm product={product} />
      </div>

      {/* Real Customer Review Screenshots Grid */}
      <ProductReviewsSection reviews={reviews} />

      {/* Mobile Fixed Button to Scroll Back to Form */}
      <MobileStickyOrderBar key={product.id} price={product.price} targetId="direct-order-form" />
    </section>
  );
}
