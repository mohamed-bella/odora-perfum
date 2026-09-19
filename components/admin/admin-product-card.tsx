"use client";

import { useState, useTransition } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  AlertTriangle,
  Eye,
  EyeOff,
  Minus,
  Pencil,
  Plus,
  Star,
  Trash2,
  ExternalLink,
} from "lucide-react";

import {
  deleteProduct,
  quickUpdateStock,
  toggleProductActive,
  toggleProductFeatured,
} from "@/actions/products";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import type { StoreProduct } from "@/lib/db/products";
import { formatMoney } from "@/lib/format";

type AdminProductCardProps = {
  product: StoreProduct;
  onEdit: (product: StoreProduct) => void;
  onDeleted?: (productId: string) => void;
};

export function AdminProductCard({
  product,
  onEdit,
  onDeleted,
}: AdminProductCardProps) {
  const [isPending, startTransition] = useTransition();
  const [stock, setStock] = useState<number>(product.stock);
  const [isFeatured, setIsFeatured] = useState<boolean>(product.featured);
  const [isActive, setIsActive] = useState<boolean>(product.active !== false);
  const [isExpanded, setIsExpanded] = useState<boolean>(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState<boolean>(false);

  // Sync state if product prop updates
  const currentStock = stock;
  const isLowStock = currentStock > 0 && currentStock <= 5;
  const isOutOfStock = currentStock === 0;

  function handleStockChange(delta: number) {
    const nextStock = Math.max(0, currentStock + delta);
    setStock(nextStock);
    startTransition(async () => {
      await quickUpdateStock(product.id, nextStock);
    });
  }

  function handleToggleFeatured() {
    const next = !isFeatured;
    setIsFeatured(next);
    startTransition(async () => {
      await toggleProductFeatured(product.id);
    });
  }

  function handleToggleActive() {
    const next = !isActive;
    setIsActive(next);
    startTransition(async () => {
      await toggleProductActive(product.id);
    });
  }

  function handleDelete() {
    startTransition(async () => {
      const res = await deleteProduct(product.id);
      if (res.ok && onDeleted) {
        onDeleted(product.id);
      }
    });
  }

  const discountPercent =
    product.compareAtPrice && product.compareAtPrice > product.price
      ? Math.round(
          ((product.compareAtPrice - product.price) / product.compareAtPrice) * 100
        )
      : null;

  return (
    <article
      className={`group relative flex flex-col border transition-all duration-200 ${
        isActive
          ? "border-black/15 bg-white hover:border-black/35 hover:shadow-lg"
          : "border-black/10 bg-[#f7f5f2] opacity-75"
      }`}
    >
      {/* Top Image Showcase */}
      <div className="relative aspect-[4/5] w-full overflow-hidden bg-[#faf8f5] p-5">
        <div className="relative size-full">
          <Image
            src={product.image || "/images/odora-bottle-real.png"}
            alt={product.name}
            fill
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
            className="object-contain p-2 drop-shadow-[0_16px_16px_rgba(0,0,0,0.18)] transition-transform duration-500 group-hover:scale-105"
          />
        </div>

        {/* Top Floating Badges */}
        <div className="absolute left-3 top-3 flex flex-wrap gap-1.5">
          <Badge className="bg-[#171611] text-[10px] font-semibold text-white">
            {product.categoryName ?? product.size}
          </Badge>
          {isFeatured && (
            <Badge className="bg-[#d71920] text-[10px] font-semibold text-white shadow-xs">
              <Star className="mr-1 size-3 fill-current" /> Featured
            </Badge>
          )}
          {!isActive && (
            <Badge variant="outline" className="border-black/20 bg-black/5 text-[10px]">
              Hidden
            </Badge>
          )}
        </div>

        {/* Stock status pill */}
        <div className="absolute right-3 top-3">
          {isOutOfStock ? (
            <Badge variant="destructive" className="text-[10px] font-bold">
              Sold out
            </Badge>
          ) : isLowStock ? (
            <Badge className="bg-amber-600 text-[10px] font-bold text-white">
              <AlertTriangle className="mr-1 size-3" /> Low stock: {currentStock}
            </Badge>
          ) : (
            <Badge className="bg-emerald-700 text-[10px] font-semibold text-white">
              {currentStock} in stock
            </Badge>
          )}
        </div>

        {/* Quick Edit Overlay Button */}
        <button
          type="button"
          onClick={() => onEdit(product)}
          className="absolute inset-x-3 bottom-3 flex items-center justify-center gap-2 rounded bg-black/85 py-2.5 text-xs font-semibold text-white backdrop-blur-xs opacity-0 transition-opacity duration-200 group-hover:opacity-100 hover:bg-[#d71920]"
        >
          <Pencil className="size-3.5" /> Edit Fragrance Details
        </button>
      </div>

      {/* Card Content */}
      <div className="flex flex-1 flex-col p-5">
        {/* Title, Subtitle, Size */}
        <div className="flex items-start justify-between gap-2">
          <div>
            <h3 className="display-title text-xl font-bold leading-tight text-black">
              {product.name}
            </h3>
            {product.subtitle && (
              <p className="mt-1 text-xs text-black/55 font-medium">{product.subtitle}</p>
            )}
          </div>
          <span className="shrink-0 rounded border border-black/10 bg-[#f4f1ea] px-2 py-0.5 text-[11px] font-semibold text-black/70">
            {product.size}
          </span>
        </div>

        {/* Pricing */}
        <div className="mt-3 flex items-baseline gap-2.5">
          <span className="display-title text-2xl font-bold text-[#151515]">
            {formatMoney(product.price)}
          </span>
          {product.compareAtPrice && product.compareAtPrice > product.price && (
            <>
              <span className="text-xs text-black/40 line-through">
                {formatMoney(product.compareAtPrice)}
              </span>
              {discountPercent && (
                <span className="rounded bg-red-100 px-1.5 py-0.5 text-[10px] font-bold text-red-700">
                  -{discountPercent}%
                </span>
              )}
            </>
          )}
        </div>

        {/* Quick Stock Controls Widget */}
        <div className="mt-4 flex items-center justify-between rounded border border-black/10 bg-[#fbf9f6] px-3 py-2">
          <span className="text-[11px] font-bold uppercase tracking-wider text-black/60">
            Stock Units
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={isPending || currentStock <= 0}
              onClick={() => handleStockChange(-1)}
              className="flex size-6 items-center justify-center rounded border border-black/15 bg-white text-black hover:bg-black/5 disabled:opacity-40"
              aria-label="Decrease stock"
            >
              <Minus className="size-3" />
            </button>
            <span className="w-8 text-center text-xs font-bold">{currentStock}</span>
            <button
              type="button"
              disabled={isPending}
              onClick={() => handleStockChange(1)}
              className="flex size-6 items-center justify-center rounded border border-black/15 bg-white text-black hover:bg-black/5 disabled:opacity-40"
              aria-label="Increase stock"
            >
              <Plus className="size-3" />
            </button>
          </div>
        </div>

        {/* Fragrance Notes Pills */}
        {(product.topNotes?.length ||
          product.heartNotes?.length ||
          product.baseNotes?.length) ? (
          <div className="mt-4 space-y-1.5 border-t border-black/5 pt-3">
            <p className="text-[10px] font-bold uppercase tracking-wider text-black/45">
              Key Olfactory Notes
            </p>
            <div className="flex flex-wrap gap-1">
              {[
                ...(product.topNotes || []).slice(0, 2),
                ...(product.heartNotes || []).slice(0, 2),
                ...(product.baseNotes || []).slice(0, 2),
              ].map((note, i) => (
                <span
                  key={`${note}-${i}`}
                  className="rounded-full bg-[#eeeae1] px-2 py-0.5 text-[10px] text-black/70 font-medium"
                >
                  {note}
                </span>
              ))}
            </div>
          </div>
        ) : null}

        {/* Description snippet */}
        <div className="mt-3 border-t border-black/5 pt-3">
          <p className="text-xs leading-relaxed text-black/65">
            {isExpanded
              ? product.description
              : `${product.description.slice(0, 110)}${
                  product.description.length > 110 ? "…" : ""
                }`}
          </p>
          {product.description.length > 110 && (
            <button
              type="button"
              onClick={() => setIsExpanded(!isExpanded)}
              className="mt-1 text-[11px] font-semibold text-[#d71920] hover:underline"
            >
              {isExpanded ? "Show less" : "Read full description"}
            </button>
          )}
        </div>

        {/* Card Actions Footer */}
        <div className="mt-auto border-t border-black/10 pt-4">
          {showDeleteConfirm ? (
            <div className="flex items-center justify-between gap-2 rounded bg-red-50 p-2 text-xs">
              <span className="font-semibold text-red-900">Delete perfume?</span>
              <div className="flex gap-1.5">
                <button
                  type="button"
                  disabled={isPending}
                  onClick={handleDelete}
                  className="rounded bg-red-600 px-2 py-1 text-xs font-bold text-white hover:bg-red-700"
                >
                  Yes, delete
                </button>
                <button
                  type="button"
                  onClick={() => setShowDeleteConfirm(false)}
                  className="rounded border border-black/15 bg-white px-2 py-1 text-xs text-black/70"
                >
                  Cancel
                </button>
              </div>
            </div>
          ) : (
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-1">
                {/* Toggle Featured */}
                <button
                  type="button"
                  onClick={handleToggleFeatured}
                  disabled={isPending}
                  className={`rounded p-2 transition-colors ${
                    isFeatured
                      ? "text-[#d71920] hover:bg-red-50"
                      : "text-black/40 hover:bg-black/5 hover:text-black"
                  }`}
                  title={isFeatured ? "Remove from featured" : "Set as featured"}
                >
                  <Star className={`size-4 ${isFeatured ? "fill-current" : ""}`} />
                </button>

                {/* Toggle Active / Visibility */}
                <button
                  type="button"
                  onClick={handleToggleActive}
                  disabled={isPending}
                  className={`rounded p-2 transition-colors ${
                    isActive
                      ? "text-black/60 hover:bg-black/5 hover:text-black"
                      : "text-amber-600 hover:bg-amber-50"
                  }`}
                  title={isActive ? "Hide from store" : "Show in store"}
                >
                  {isActive ? <Eye className="size-4" /> : <EyeOff className="size-4" />}
                </button>

                {/* External link to storefront */}
                <Link
                  href={`/store/${product.slug}`}
                  target="_blank"
                  className="rounded p-2 text-black/40 hover:bg-black/5 hover:text-black"
                  title="View on customer store"
                >
                  <ExternalLink className="size-4" />
                </Link>
              </div>

              <div className="flex items-center gap-1.5">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => onEdit(product)}
                  className="border-black/20 text-xs font-semibold hover:bg-black hover:text-white"
                >
                  <Pencil className="mr-1.5 size-3" /> Edit
                </Button>

                <button
                  type="button"
                  onClick={() => setShowDeleteConfirm(true)}
                  className="rounded p-2 text-black/35 hover:bg-red-50 hover:text-red-600"
                  title="Delete fragrance"
                >
                  <Trash2 className="size-4" />
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </article>
  );
}
