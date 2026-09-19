"use client";

import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight } from "lucide-react";

import type { StoreProduct } from "@/lib/db/products";
import { formatMoney } from "@/lib/format";

export function ProductCard({ product }: { product: StoreProduct }) {
  const isCloudinaryOrLocal =
    product.image.startsWith("/") || product.image.includes("res.cloudinary.com");

  return (
    <motion.article
      initial={false}
      whileHover={{ y: -4 }}
      transition={{ duration: 0.25 }}
      className="group relative flex flex-col justify-between overflow-hidden rounded-2xl border border-black/10 bg-white p-4 shadow-xs transition-all duration-300 hover:border-black/25 hover:shadow-md"
    >
      {/* Product Image Container: Pure White Background, No Colored Tones */}
      <Link
        href={`/store/${product.slug}`}
        className="relative block aspect-square w-full overflow-hidden rounded-xl bg-white"
      >
        <div className="relative h-full w-full p-4">
          <Image
            src={product.image || "/images/odora-bottle-real.png"}
            alt={`${product.name} perfume flacon`}
            fill
            sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
            unoptimized={!isCloudinaryOrLocal}
            className="object-contain transition-transform duration-500 ease-out group-hover:scale-105"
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
      <div className="pt-4 text-center">
        <Link
          href={`/store/${product.slug}`}
          className="block font-sans text-base font-bold text-black transition-colors hover:text-[#d71920] line-clamp-1"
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
            {formatMoney(product.price)}
          </span>
          {product.compareAtPrice ? (
            <span className="font-mono text-xs text-black/35 line-through">
              {formatMoney(product.compareAtPrice)}
            </span>
          ) : null}
        </div>
      </div>

      {/* Full-width, fully rounded black button containing "Voir les détails" */}
      <div className="pt-4">
        <Link
          href={`/store/${product.slug}`}
          className="flex w-full items-center justify-center gap-2 rounded-full bg-black py-2.5 px-4 text-xs font-bold uppercase tracking-wider text-white shadow-xs transition-all hover:bg-[#d71920] active:scale-[0.98]"
        >
          <span>Voir les détails</span>
          <ArrowRight className="size-3.5 transition-transform group-hover:translate-x-0.5" />
        </Link>
      </div>
    </motion.article>
  );
}
