"use client";

import { useState } from "react";
import { X, ZoomIn } from "lucide-react";
import type { ReviewScreenshot } from "@/lib/db/reviews";

interface ProductReviewsSectionProps {
  reviews: ReviewScreenshot[];
}

export function ProductReviewsSection({ reviews }: ProductReviewsSectionProps) {
  const [activeLightbox, setActiveLightbox] = useState<string | null>(null);

  if (!reviews || reviews.length === 0) {
    return null;
  }

  return (
    <section className="mt-14 border-t border-white/20 pt-10 sm:mt-20 sm:pt-14">
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-[10px] font-bold uppercase tracking-[0.24em] text-[#f0d797]">Preuves sociales</p>
          <h2 className="mt-2 text-2xl font-extrabold tracking-tight text-white sm:text-3xl">Ils ont choisi ODORA</h2>
        </div>
        <span className="rounded-full border border-[#d7b872]/35 bg-black/10 px-3 py-2 text-[10px] font-bold uppercase tracking-[0.14em] text-[#f0d797]">
          ★ 4,9/5 · 400+ avis
        </span>
      </div>

      {/* Pure Grid of Review Screenshots */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 sm:gap-4">
        {reviews.map((rev) => (
          <div
            key={rev.id}
            onClick={() => setActiveLightbox(rev.image)}
            className="group relative aspect-[3/4] w-full overflow-hidden rounded-xl border border-white/20 bg-white shadow-xs cursor-pointer transition-all hover:border-white hover:shadow-md"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={rev.image}
              alt="Customer review screenshot"
              className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
              onError={(e) => {
                const el = e.currentTarget;
                el.onerror = null;
                el.src = "/images/odora-bottle-real.png";
              }}
            />

            {/* Hover Zoom Overlay */}
            <div className="absolute inset-0 flex items-center justify-center bg-black/25 opacity-0 backdrop-blur-[1px] transition-opacity group-hover:opacity-100">
              <span className="flex items-center gap-1.5 rounded-full bg-white/95 px-3 py-1.5 text-[11px] font-bold text-black shadow-md">
                <ZoomIn className="size-3.5" /> Zoom
              </span>
            </div>
          </div>
        ))}
      </div>

      {/* Lightbox / Zoom Dialog */}
      {activeLightbox && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4 backdrop-blur-sm"
          onClick={() => setActiveLightbox(null)}
        >
          <div
            className="relative max-h-[92vh] max-w-3xl overflow-hidden rounded-2xl bg-white p-2.5 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setActiveLightbox(null)}
              className="absolute top-4 right-4 z-10 rounded-full bg-black/75 p-2 text-white hover:bg-black transition-colors cursor-pointer"
              aria-label="Close full size screenshot"
            >
              <X className="size-5" />
            </button>

            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={activeLightbox}
              alt="Review Full Size Screenshot"
              className="max-h-[85vh] w-auto rounded-xl object-contain mx-auto"
            />
          </div>
        </div>
      )}
    </section>
  );
}
