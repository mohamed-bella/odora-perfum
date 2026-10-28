"use client";

import { useState } from "react";
import Image, { type ImageLoaderProps } from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight, LoaderCircle } from "lucide-react";

import type { StoreProduct } from "@/lib/db/products";
import { formatMoney } from "@/lib/format";

export type ProductCardData = Pick<
  StoreProduct,
  "id" | "slug" | "name" | "image" | "categoryName" | "size" | "price" | "compareAtPrice" | "featured"
>;

const FALLBACK_IMAGE = "/images/odora-bottle-real.png";

function cloudinaryCardLoader({ src, width }: ImageLoaderProps) {
  const match = src.match(/^(https:\/\/res\.cloudinary\.com\/[^/]+\/image\/upload\/)(?:[^/]+\/)?(v\d+\/.+)$/);
  if (!match) return src;
  return `${match[1]}c_pad,b_rgb:ffffff,w_${width},h_${width},f_auto,q_auto/${match[2]}`;
}

export function ProductCard({ product, priority = false }: { product: ProductCardData; priority?: boolean }) {
  const [imageSrc, setImageSrc] = useState(product.image || FALLBACK_IMAGE);
  const [imageStatus, setImageStatus] = useState<"loading" | "loaded" | "error">("loading");
  const isCloudinary = imageSrc.startsWith("https://res.cloudinary.com/");
  const isCloudinaryOrLocal = imageSrc.startsWith("/") || isCloudinary;

  return (
    <motion.article
      initial={false}
      whileHover={{ y: -4 }}
      transition={{ duration: 0.25 }}
      className="group relative flex h-full min-h-[380px] w-full flex-col justify-between overflow-hidden rounded-2xl border border-black/10 bg-white p-4 shadow-xs transition-all duration-300 hover:border-[#8b1e24]/60 hover:shadow-[0_0_20px_rgba(139,30,36,0.28)] sm:min-h-[430px]"
    >
      {/* Product Image Container: Pure White Background, No Colored Tones */}
      <Link
        href={`/store/${product.slug}`}
        className="relative block aspect-square w-full overflow-hidden rounded-xl bg-white"
      >
        <div className="relative h-full w-full p-4">
          {imageStatus === "loading" && (
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 flex items-center justify-center"
            >
              <LoaderCircle className="size-6 animate-spin text-[#8b1e24]" />
            </span>
          )}
          {imageStatus === "error" && (
            <span className="absolute inset-0 flex items-center justify-center px-4 text-center text-xs text-black/50">
              Image indisponible
            </span>
          )}
          <Image
            key={imageSrc}
            src={imageSrc}
            alt={`${product.name} perfume flacon`}
            fill
            sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
            priority={priority}
            loading={priority ? undefined : "lazy"}
            loader={isCloudinary ? cloudinaryCardLoader : undefined}
            unoptimized={!isCloudinaryOrLocal}
            onLoad={() => setImageStatus("loaded")}
            onError={() => {
              if (imageSrc === FALLBACK_IMAGE) {
                setImageStatus("error");
              } else {
                setImageSrc(FALLBACK_IMAGE);
                setImageStatus("loading");
              }
            }}
            className={`object-contain transition-[opacity,transform] duration-500 ease-out group-hover:scale-105 ${imageStatus === "loaded" ? "opacity-100" : "opacity-0"}`}
          />
        </div>

        {/* Subtle Badge */}
        {product.featured && (
          <span className="absolute left-2.5 top-2.5 rounded-full bg-[#111] px-2.5 py-1 text-[9px] font-bold uppercase tracking-wider text-white shadow-xs">
            En vedette
          </span>
        )}
      </Link>

      {/* Info Section: Title & Price */}
      <div className="min-h-[7.5rem] pt-4 text-center">
        <Link
          href={`/store/${product.slug}`}
          className="block min-h-[4.125rem] font-sans text-base font-bold leading-snug text-black transition-colors hover:text-[#d71920] line-clamp-3"
          title={product.name}
        >
          {product.name}
        </Link>

        <p className="mt-1 truncate text-[11px] text-black/45">
          {product.categoryName ?? "Eau de Parfum"} · {product.size}
        </p>

        {/* Price */}
        <div className="mt-2.5 flex items-center justify-center gap-2">
          <span className="font-mono text-sm font-extrabold text-black">
            {product.price > 0 ? formatMoney(product.price) : "Prix sur demande"}
          </span>
          {product.compareAtPrice ? (
            <span className="font-mono text-xs text-black/35 line-through">
              {formatMoney(product.compareAtPrice)}
            </span>
          ) : null}
        </div>
      </div>

      {/* Full-width, fully rounded dark red button containing "Voir les détails" */}
      <div className="pt-4">
        <Link
          href={`/store/${product.slug}`}
          className="flex w-full items-center justify-center gap-2 rounded-full bg-[#8b1e24] py-2.5 px-4 text-xs font-bold uppercase tracking-wider text-white shadow-xs transition-all hover:bg-[#74161c] active:scale-[0.98]"
        >
          <span>Voir les détails</span>
          <ArrowRight className="size-3.5 transition-transform group-hover:translate-x-0.5" />
        </Link>
      </div>
    </motion.article>
  );
}
